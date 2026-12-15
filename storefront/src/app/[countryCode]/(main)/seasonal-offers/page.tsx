// src/app/[countryCode]/(main)/seasonal-offers/page.tsx  (NEW route)
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { getRegion } from "@lib/data/regions"
import { getLusakaDate } from "@modules/deals/lib/deals"
import { getOffersConfig } from "@modules/seasonal-offers/config"
import { getActiveSeason } from "@modules/seasonal-offers/lib/active"
import { getPopularity } from "@modules/seasonal-offers/lib/popularity"
import { buildSeasonalData } from "@modules/seasonal-offers/lib/scoring"
import SeasonalEmpty from "@modules/seasonal-offers/components/seasonal-empty"
import SeasonalTemplate from "@modules/seasonal-offers/templates/SeasonalTemplate"

export const revalidate = 0

export const metadata: Metadata = {
  title: "Seasonal Offers",
  description: "Our seasonal picks for hosting, gifting and treating the family, with same-day delivery across Lusaka.",
}

// Only what ranking needs: prices, stock, categories, tags (for the Admin pin/exclude tags).
// If your listProducts already returns these, you can drop `fields`.
const FIELDS =
  "id,title,handle,thumbnail,created_at,*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*categories,*tags"

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ debug?: string }>
}

export default async function SeasonalOffersPage(props: Props) {
  const { countryCode } = await props.params
  const sp = await props.searchParams

  const region = await getRegion(countryCode)
  if (!region) return notFound()

  const season = getActiveSeason()
  const phase = season.phase
  const config = season.active ? getOffersConfig(season.id) : null
  if (!season.active || !phase || !config) return <SeasonalEmpty />

  const [
    {
      response: { products },
    },
    categories,
    popularity,
  ] = await Promise.all([
    listProducts({ countryCode, queryParams: { limit: 100, fields: FIELDS } }),
    listCategories(),
    getPopularity(), // null until orders exist
  ])

  const data = buildSeasonalData({
    products,
    categories: categories ?? [],
    config,
    phaseId: phase.id,
    seed: getLusakaDate(),
    currencyCode: region.currency_code,
    popularity,
    debug: process.env.NODE_ENV !== "production" && sp.debug === "1",
  })

  const hero = config.phases[phase.id]?.hero ?? {
    eyebrow: "Seasonal Offers",
    title: season.label,
    subtitle: "Our picks for the season, refreshed daily.",
  }

  return <SeasonalTemplate data={data} hero={hero} timeline={config.timeline} currentPhaseId={phase.id} />
}
