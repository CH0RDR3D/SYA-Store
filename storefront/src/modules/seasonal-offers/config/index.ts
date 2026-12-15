import type { OffersConfig } from "./types"
import { festive2026Offers } from "./festive-2026"

/** Register each season's offers config here (valentines, womens-day, ...). Key = season id. */
const CONFIGS: Record<string, OffersConfig> = {
  [festive2026Offers.seasonId]: festive2026Offers,
}

export const getOffersConfig = (seasonId: string): OffersConfig | null => CONFIGS[seasonId] ?? null
