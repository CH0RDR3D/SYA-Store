import type { QuickAddProduct } from "@modules/products/components/product-actions/quick-add-button"

export type Weights = {
  merchant: number
  category: number
  keyword: number
  discount: number
  giftPrice: number
  popularity: number
  freshness: number
}
export const WEIGHT_KEYS: (keyof Weights)[] = [
  "merchant", "category", "keyword", "discount", "giftPrice", "popularity", "freshness",
]

/** Field-compatible with the deals page's DealItem, so GiftTagCard can render it. */
export type SeasonalItem = {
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
  score: number
  pinned: boolean
}

export type Popularity = { totalOrders: number; byProduct: Record<string, number> }

export type SeasonalRoom = { id: string; emoji: string; title: string; subtitle: string; ids: string[] }

export type DebugInfo = {
  phaseId: string
  poolSize: number
  excluded: { tag: number; noPrice: number; noImage: number; outOfStock: number }
  inventoryUnknown: number
  popularityActive: boolean
  weights: Weights
  top: { title: string; score: number; pinned: boolean; breakdown: Weights; jitter: number }[]
}

export type SeasonalData = {
  items: Record<string, SeasonalItem>
  candidateIds: string[]
  topIds: string[]
  rooms: SeasonalRoom[]
  affinity: Record<string, string[]>
  currencyCode: string
  debug?: DebugInfo
}
