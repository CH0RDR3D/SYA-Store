import type { HttpTypes } from "@medusajs/types"
import type { QuickAddProduct } from "@modules/products/components/product-actions/quick-add-button"

/* Budget tiers (single place to edit). Prices are Medusa major units (ZMK). */
export const BUDGET_TIERS = [
  { id: "u500", label: "Under K500", test: (p: number) => p < 500 },
  { id: "u1000", label: "Under K1,000", test: (p: number) => p < 1000 },
  { id: "1000plus", label: "K1,000+", test: (p: number) => p >= 1000 },
] as const

const SECTION_SIZE = 8
const MAX_CATEGORY_CHIPS = 8

/** Slim, serialisable product shape: keeps the RSC payload small for mobile. */
export type DealItem = {
  id: string
  handle: string
  title: string
  thumbnail: string | null
  price: number
  original: number
  savings: number
  pct: number
  onSale: boolean
  fromPrice: boolean
  topCategoryIds: string[]
  quickAddProduct: QuickAddProduct
}
export type DealCategory = { id: string; name: string; handle: string }
export type DealSections = { savings: string[]; budget: string[]; picks: string[] }
export type DealsData = {
  items: DealItem[]
  sections: DealSections
  categories: DealCategory[]
  currencyCode: string
}

export function getLusakaDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lusaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value
  const year = part("year")
  const month = part("month")
  const day = part("day")

  if (!year || !month || !day) {
    throw new Error("Unable to determine the current date in Africa/Lusaka.")
  }

  return `${year}-${month}-${day}`
}

/* ── pricing ─────────────────────────────────────────────────────────────── */
function priceInfo(p: HttpTypes.StoreProduct) {
  let best: { price: number; original: number } | null = null
  const distinct = new Set<number>()
  for (const v of p.variants ?? []) {
    const cp = v.calculated_price
    const price = cp?.calculated_amount
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) continue
    distinct.add(price)
    const original =
      typeof cp?.original_amount === "number" &&
      Number.isFinite(cp.original_amount) &&
      cp.original_amount >= price
        ? cp.original_amount
        : price
    if (!best || price < best.price) best = { price, original }
  }
  if (!best) return null
  const pct = best.original > best.price ? Math.round(((best.original - best.price) / best.original) * 100) : 0
  const onSale = pct >= 1
  return {
    price: best.price,
    original: onSale ? best.original : best.price,
    savings: onSale ? best.original - best.price : 0,
    pct,
    onSale,
    fromPrice: distinct.size > 1,
  }
}

/* ── deterministic "random" (same picks all day, rotates daily, no hydration mismatch) ── */
function xmur3(str: string) {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return (h ^= h >>> 16) >>> 0
  }
}
function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function seededShuffle<T extends { id: string }>(list: T[], seed: string): T[] {
  const rand = mulberry32(xmur3(seed)())
  const a = [...list].sort((x, y) => x.id.localeCompare(y.id)) // stable base order
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* ── build everything the page needs, on the server ─────────────────────── */
export function buildDealsData(args: {
  products: HttpTypes.StoreProduct[]
  categories: HttpTypes.StoreProductCategory[]
  seed: string // e.g. today's Lusaka date
  currencyCode: string
}): DealsData {
  const { products, categories, seed, currencyCode } = args

  // child category -> its top-level ancestor
  let tops = (categories ?? []).filter((c) => !c.parent_category_id)
  if (!tops.length) tops = categories ?? []
  const topOf = new Map<string, string>()
  const walk = (c: HttpTypes.StoreProductCategory, topId: string) => {
    topOf.set(c.id, topId)
    c.category_children?.forEach((ch) => walk(ch, topId))
  }
  tops.forEach((c) => walk(c, c.id))

  const items: DealItem[] = []
  for (const p of products ?? []) {
    const info = priceInfo(p)
    if (!info || !p.handle) continue
    const topIds = Array.from(new Set((p.categories ?? []).map((c) => topOf.get(c.id) ?? c.id)))
    items.push({
      id: p.id,
      handle: p.handle,
      title: p.title ?? "",
      thumbnail: p.thumbnail ?? null,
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
      ...info,
    })
  }

  // category chips: top-level only, hide empty ones
  const counts = new Map<string, number>()
  items.forEach((i) => i.topCategoryIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1)))
  const chipCategories: DealCategory[] = tops
    .filter((c) => (counts.get(c.id) ?? 0) > 0)
    .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0))
    .slice(0, MAX_CATEGORY_CHIPS)
    .map((c) => ({ id: c.id, name: c.name, handle: c.handle }))

  // sections (no product appears twice)
  const savings = items
    .filter((i) => i.onSale)
    .sort((a, b) => b.pct - a.pct || b.savings - a.savings)
    .slice(0, SECTION_SIZE)
  const used = new Set(savings.map((i) => i.id))

  const budget = seededShuffle(
    items.filter((i) => BUDGET_TIERS[0].test(i.price) && !used.has(i.id)),
    `${seed}:budget`
  ).slice(0, SECTION_SIZE)
  budget.forEach((i) => used.add(i.id))

  const picks = seededShuffle(items.filter((i) => !used.has(i.id)), `${seed}:picks`).slice(0, SECTION_SIZE)

  return {
    items,
    categories: chipCategories,
    currencyCode,
    sections: {
      savings: savings.map((i) => i.id),
      budget: budget.map((i) => i.id),
      picks: picks.map((i) => i.id),
    },
  }
}
