import type { Weights } from "../lib/types"

export type RoomConfig = {
  id: string
  emoji: string
  title: string
  subtitle: string
  /** squashed (lowercase, letters+digits only) category name/handle fragments -> fit 0..1 */
  categoryFit?: Record<string, number>
  keywords?: string[]
  /** use the season-wide category fit + keywords instead of the room's own */
  useGlobalFit?: boolean
  /** every category qualifies (e.g. a price-based room) */
  anyCategory?: boolean
  maxPrice?: number
  onlyOnSale?: boolean
  weights?: Partial<Weights>
}

export type PhaseOffers = {
  hero: { eyebrow: string; title: string; subtitle: string }
  weights?: Partial<Weights>
  categoryFit?: Record<string, number>
  roomOrder?: string[]
}

export type OffersConfig = {
  seasonId: string
  /** Medusa Admin product tag that PINS a product into the top picks (case-insensitive) */
  adminTag: string
  /** Medusa Admin product tag that HIDES a product from this page */
  excludeTag: string
  baseWeights: Weights // relative; normalised to 100 automatically
  categoryFit: Record<string, number>
  keywords: string[]
  giftBand: { min: number; idealFrom: number; idealTo: number; max: number }
  rooms: RoomConfig[]
  timeline: { phaseId: string; label: string }[]
  phases: Record<string, PhaseOffers>
}
