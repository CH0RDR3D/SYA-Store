import type { Popularity } from "./types"

/**
 * No orders yet, so this returns null and the popularity weight is redistributed to the other signals.
 * Contract for later: { totalOrders, byProduct: { [productId]: unitsSoldRecently } }.
 * Once orders flow, implement it as a custom Medusa STORE route (e.g. GET /store/popularity) that aggregates orders
 * on the backend. Never expose the admin API or its keys to the storefront. The engine only switches popularity
 * on when totalOrders >= 10 (MIN_ORDERS_FOR_POPULARITY).
 */
export async function getPopularity(): Promise<Popularity | null> {
  return null
}
