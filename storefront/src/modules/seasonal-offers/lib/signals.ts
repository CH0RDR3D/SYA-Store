import type { HttpTypes } from "@medusajs/types"

export const squash = (s?: string | null) => (s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "")
/** Lowercased words with a leading space, so " fryer" matches "fryers" but not "airfryer"-style noise mid-word. */
export const words = (s?: string | null) => ` ${(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()}`

/** cyrb53-style string hash -> [0,1). Deterministic, used for the daily jitter. */
export function hash01(str: string): number {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)) / 9007199254740992
}

/**
 * Lowest price among PURCHASABLE variants. A variant is purchasable if inventory is not managed, backorders are
 * allowed, or quantity > 0. Unknown quantity (field not returned) counts as purchasable and is reported, so a
 * missing field never hides your whole catalogue.
 */
export function sellable(p: HttpTypes.StoreProduct) {
  let hasPrice = false
  let inventoryUnknown = false
  let best: { price: number; original: number } | null = null
  const distinct = new Set<number>()
  for (const v of p.variants ?? []) {
    const cp = v.calculated_price
    const price = cp?.calculated_amount
    if (typeof price !== "number") continue
    hasPrice = true
    const qty = v.inventory_quantity
    const managed = v.manage_inventory !== false
    let ok: boolean
    if (!managed || v.allow_backorder) ok = true
    else if (typeof qty === "number") ok = qty > 0
    else {
      ok = true
      inventoryUnknown = true
    }
    if (!ok) continue
    distinct.add(price)
    const original = typeof cp?.original_amount === "number" ? cp.original_amount : price
    if (!best || price < best.price) best = { price, original }
  }
  if (!best) return { hasPrice, inStock: false, inventoryUnknown, price: 0, original: 0, savings: 0, pct: 0, onSale: false, fromPrice: false }
  const pct = best.original > best.price ? Math.round(((best.original - best.price) / best.original) * 100) : 0
  const onSale = pct >= 1
  return {
    hasPrice,
    inStock: true,
    inventoryUnknown,
    price: best.price,
    original: onSale ? best.original : best.price,
    savings: onSale ? best.original - best.price : 0,
    pct,
    onSale,
    fromPrice: distinct.size > 1,
  }
}

/* ── signals, each 0..1 ─────────────────────────────────────────────────── */
export function categorySignal(catText: string, fit: Record<string, number>): number {
  let m = 0
  for (const [k, w] of Object.entries(fit)) if (catText.includes(k)) m = Math.max(m, w)
  return m
}
export function keywordSignal(wordText: string, kws: string[]): number {
  let n = 0
  for (const k of kws) if (wordText.includes(` ${k.toLowerCase()}`)) n++
  return Math.min(1, n / 2)
}
export const discountSignal = (pct: number) => Math.min(1, pct / 50)
export function giftPriceSignal(price: number, b: { min: number; idealFrom: number; idealTo: number; max: number }): number {
  if (price < b.min) return 0.3
  if (price < b.idealFrom) return 0.3 + (0.7 * (price - b.min)) / (b.idealFrom - b.min)
  if (price <= b.idealTo) return 1
  if (price < b.max) return 1 - (price - b.idealTo) / (b.max - b.idealTo)
  return 0
}
export function freshnessSignal(createdAt: number, now: number): number {
  if (!createdAt) return 0
  const days = (now - createdAt) / 86_400_000
  return Math.max(0, 1 - Math.min(1, days / 60))
}
