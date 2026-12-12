import { HttpTypes } from "@medusajs/types"

/**
 * Generates a simple hash for a string key
 */
function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash |= 0
  }
  return Math.abs(hash)
}

/**
 * Daily curation function that deterministically shuffles and selects products
 * based on the current calendar date (YYYY-MM-DD), refreshing every 24 hours.
 */
export function getDailyCuratedProducts(
  products: HttpTypes.StoreProduct[],
  count: number = 8,
  seedKey: string = "editors-pick"
): HttpTypes.StoreProduct[] {
  if (!products || !products.length) return []

  const todayStr = new Date().toISOString().slice(0, 10)

  // Map each product to a daily score based on its ID + today's date + seed key
  const scored = products.map((product) => {
    const hash = hashString(`${todayStr}-${seedKey}-${product.id}`)
    return { product, score: hash }
  })

  // Sort by daily hash score to curate products for today
  scored.sort((a, b) => b.score - a.score)

  return scored.slice(0, count).map((item) => item.product)
}

/**
 * Curate products with an active Medusa sale price.
 */
export function getDailyDealsProducts(
  products: HttpTypes.StoreProduct[],
  count: number = 8
): HttpTypes.StoreProduct[] {
  if (!products || !products.length) return []

  const discounted = products.filter((p) => {
    return p.variants?.some((variant) => {
      const price = variant.calculated_price
      return (
        price?.calculated_price?.price_list_type === "sale" &&
        typeof price.original_amount === "number" &&
        typeof price.calculated_amount === "number" &&
        price.original_amount > price.calculated_amount
      )
    })
  })

  return getDailyCuratedProducts(discounted, count, "daily-deals")
}
