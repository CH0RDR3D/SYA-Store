import type { HttpTypes } from "@medusajs/types"
import type { OffersConfig, RoomConfig } from "../config/types"
import { CANDIDATE_N, CAP_CANDIDATES, CAP_TOP, JITTER, MIN_ORDERS_FOR_POPULARITY, ROOM_POOL, TOP_N } from "./constants"
import { rank, selectDiverse } from "./select"
import { categorySignal, discountSignal, freshnessSignal, giftPriceSignal, hash01, keywordSignal, sellable, squash, words } from "./signals"
import type { DebugInfo, Popularity, SeasonalData, SeasonalItem, Weights } from "./types"
import { WEIGHT_KEYS } from "./types"

type Pooled = Omit<SeasonalItem, "score"> & { catText: string; wordText: string; createdAt: number }
type Ctx = { fit: Record<string, number>; kws: string[]; weights: Weights; allCategories?: boolean }
type Scored = Pooled & { score: number; sig: Weights; breakdown: Weights; jitter: number }

/** Scale weights to sum 100. If popularity is not active its share is redistributed across the rest. */
export function normaliseWeights(w: Weights, popularityActive: boolean): Weights {
  const x: Weights = { ...w, popularity: popularityActive ? w.popularity : 0 }
  const sum = WEIGHT_KEYS.reduce((s, k) => s + Math.max(0, x[k]), 0) || 1
  const out = {} as Weights
  for (const k of WEIGHT_KEYS) out[k] = (Math.max(0, x[k]) / sum) * 100
  return out
}

export type BuildArgs = {
  products: HttpTypes.StoreProduct[]
  categories: HttpTypes.StoreProductCategory[]
  config: OffersConfig
  phaseId: string
  seed: string // today's Lusaka date: same ranking all day, light variation across days
  currencyCode: string
  popularity?: Popularity | null
  debug?: boolean
  now?: number
}

const r1 = (n: number) => Math.round(n * 10) / 10

export function buildSeasonalData(args: BuildArgs): SeasonalData {
  const { products, categories, config, phaseId, seed, currencyCode, popularity = null, debug = false } = args
  const now = args.now ?? Date.now()
  const phase = config.phases[phaseId]
  const popularityActive = !!popularity && popularity.totalOrders >= MIN_ORDERS_FOR_POPULARITY
  const popById = popularityActive ? popularity!.byProduct : {}
  const popMax = popularityActive ? Math.max(1, ...Object.values(popById)) : 1

  /* top-level category helpers */
  let tops = (categories ?? []).filter((c) => !c.parent_category_id)
  if (!tops.length) tops = categories ?? []
  const topOf = new Map<string, string>()
  const topById = new Map(tops.map((c) => [c.id, c]))
  const walk = (c: HttpTypes.StoreProductCategory, topId: string) => {
    topOf.set(c.id, topId)
    c.category_children?.forEach((ch) => walk(ch, topId))
  }
  tops.forEach((c) => walk(c, c.id))

  /* hard filters + slim pool */
  const excluded = { tag: 0, noPrice: 0, noImage: 0, outOfStock: 0 }
  let inventoryUnknown = 0
  const adminTag = config.adminTag.toLowerCase()
  const excludeTag = config.excludeTag.toLowerCase()
  const pool: Pooled[] = []
  for (const p of products ?? []) {
    const tagValues = (p.tags ?? []).map((t) => (t.value ?? "").trim().toLowerCase())
    if (tagValues.includes(excludeTag)) { excluded.tag++; continue }
    const s = sellable(p)
    if (!s.hasPrice) { excluded.noPrice++; continue }
    if (!p.thumbnail || !p.handle) { excluded.noImage++; continue }
    if (!s.inStock) { excluded.outOfStock++; continue }
    if (s.inventoryUnknown) inventoryUnknown++

    const cats = p.categories ?? []
    const topIds = Array.from(new Set(cats.map((c) => topOf.get(c.id) ?? c.id)))
    const catText = cats
      .flatMap((c) => {
        const t = topById.get(topOf.get(c.id) ?? c.id)
        return [c.name, c.handle, t?.name, t?.handle]
      })
      .map(squash)
      .join("|")
    const plainTags = tagValues.filter((t) => !t.startsWith("season:"))
    pool.push({
      id: p.id,
      handle: p.handle,
      title: p.title ?? "",
      thumbnail: p.thumbnail,
      price: s.price,
      original: s.original,
      savings: s.savings,
      pct: s.pct,
      onSale: s.onSale,
      fromPrice: s.fromPrice,
      topCategoryIds: topIds,
      quickAddProduct: {
        title: p.title ?? "",
        handle: p.handle,
        options: p.options,
        variants: (p.variants ?? []).map((variant) => ({
          id: variant.id,
          manage_inventory: variant.manage_inventory,
          allow_backorder: variant.allow_backorder,
          inventory_quantity: variant.inventory_quantity,
          options: variant.options,
        })),
      },
      pinned: tagValues.includes(adminTag),
      catText,
      wordText: words(`${p.title ?? ""} ${plainTags.join(" ")}`),
      createdAt: p.created_at ? new Date(p.created_at).getTime() : 0,
    })
  }

  /* scoring */
  const fit = { ...config.categoryFit, ...(phase?.categoryFit ?? {}) }
  const globalWeights = normaliseWeights({ ...config.baseWeights, ...(phase?.weights ?? {}) }, popularityActive)

  const evaluate = (p: Pooled, ctx: Ctx): Scored => {
    const sig: Weights = {
      merchant: p.pinned ? 1 : 0,
      category: ctx.allCategories ? 1 : categorySignal(p.catText, ctx.fit),
      keyword: keywordSignal(p.wordText, ctx.kws),
      discount: discountSignal(p.pct),
      giftPrice: giftPriceSignal(p.price, config.giftBand),
      popularity: popularityActive ? Math.min(1, (popById[p.id] ?? 0) / popMax) : 0,
      freshness: freshnessSignal(p.createdAt, now),
    }
    const jitter = (hash01(`${seed}:${p.id}`) - 0.5) * 2 * JITTER
    const breakdown = {} as Weights
    let score = jitter
    for (const k of WEIGHT_KEYS) {
      breakdown[k] = ctx.weights[k] * sig[k]
      score += breakdown[k]
    }
    return { ...p, score: r1(score), sig, breakdown, jitter }
  }

  const globalCtx: Ctx = { fit, kws: config.keywords, weights: globalWeights }
  const scored = pool.map((p) => evaluate(p, globalCtx))
  const byId = new Map(scored.map((s) => [s.id, s]))

  // Relevance gate: must fit the occasion by category or keyword, or be pinned by the merchant.
  const relevant = scored.filter((s) => s.pinned || s.sig.category > 0 || s.sig.keyword > 0)
  const rest = scored.filter((s) => !(s.pinned || s.sig.category > 0 || s.sig.keyword > 0))
  const ordered = [...rank(relevant), ...rank(rest)]
  const candidates = selectDiverse(ordered, CANDIDATE_N, CAP_CANDIDATES)
  const topIds = selectDiverse(rank(candidates), TOP_N, CAP_TOP).map((i) => i.id)

  /* rooms */
  const used = new Set(topIds)
  const order = phase?.roomOrder ?? []
  const rooms = [...config.rooms].sort((a, b) => {
    const ia = order.indexOf(a.id), ib = order.indexOf(b.id)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })
  const outRooms: SeasonalData["rooms"] = []
  for (const room of rooms) {
    const ctx: Ctx = {
      fit: room.useGlobalFit ? fit : room.categoryFit ?? {},
      kws: room.keywords ?? (room.useGlobalFit ? config.keywords : []),
      weights: normaliseWeights({ ...config.baseWeights, ...(phase?.weights ?? {}), ...(room.weights ?? {}) }, popularityActive),
      allCategories: room.anyCategory,
    }
    const picked = rank(
      pool
        .filter((p) => !used.has(p.id))
        .filter((p) => (room.maxPrice == null || p.price < room.maxPrice) && (!room.onlyOnSale || p.onSale))
        .map((p) => evaluate(p, ctx))
        .filter((s) => room.anyCategory || s.sig.category > 0 || s.sig.keyword > 0)
    ).slice(0, ROOM_POOL)
    picked.forEach((s) => used.add(s.id))
    if (picked.length) outRooms.push({ id: room.id, emoji: room.emoji, title: room.title, subtitle: room.subtitle, ids: picked.map((s) => s.id) })
  }

  /* serialise: only what the page shows. Scores are always the GLOBAL ones (the browser re-ranks with them). */
  const slim = (s: Scored): SeasonalItem => ({
    id: s.id, handle: s.handle, title: s.title, thumbnail: s.thumbnail, price: s.price, original: s.original,
    savings: s.savings, pct: s.pct, onSale: s.onSale, fromPrice: s.fromPrice, topCategoryIds: s.topCategoryIds,
    quickAddProduct: s.quickAddProduct,
    score: s.score, pinned: s.pinned,
  })
  const items: Record<string, SeasonalItem> = {}
  for (const id of [...candidates.map((c) => c.id), ...outRooms.flatMap((r) => r.ids)]) {
    const s = byId.get(id)
    if (s) items[id] = slim(s)
  }
  const affinity: Record<string, string[]> = {}
  for (const p of pool) affinity[p.id] = p.topCategoryIds

  let debugInfo: DebugInfo | undefined
  if (debug) {
    debugInfo = {
      phaseId,
      poolSize: pool.length,
      excluded,
      inventoryUnknown,
      popularityActive,
      weights: Object.fromEntries(WEIGHT_KEYS.map((k) => [k, r1(globalWeights[k])])) as Weights,
      top: ordered.slice(0, 30).map((s) => ({
        title: s.title, score: s.score, pinned: s.pinned, jitter: r1(s.jitter),
        breakdown: Object.fromEntries(WEIGHT_KEYS.map((k) => [k, r1(s.breakdown[k])])) as Weights,
      })),
    }
  }

  return { items, candidateIds: candidates.map((c) => c.id), topIds, rooms: outRooms, affinity, currencyCode, debug: debugInfo }
}
