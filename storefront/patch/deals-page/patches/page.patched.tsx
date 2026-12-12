import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { getRegion } from "@lib/data/regions"
import { lusakaDate } from "themes"
import { buildDealsData } from "@modules/deals/lib/deals"
import DealsTemplate from "@modules/deals/templates/DealsTemplate"

export const revalidate = 0

export const metadata: Metadata = {
  title: "Deals & Gift Ideas",
  description: "Today's deals and gift ideas, with same-day delivery across Lusaka.",
}

type Params = {
  params: Promise<{
    countryCode: string
  }>
}

// Only what the deals page needs (smaller response = faster on mobile).
// If your listProducts already returns variants' calculated_price and categories, you can drop `fields`.
const DEALS_FIELDS = "id,title,handle,thumbnail,*variants.calculated_price,*categories"

export default async function DealsPage(props: Params) {
  const params = await props.params
  const { countryCode } = params

  const region = await getRegion(countryCode)
  if (!region) {
    return notFound()
  }

  const [
    {
      response: { products },
    },
    categories,
  ] = await Promise.all([
    listProducts({
      countryCode,
      queryParams: { limit: 100, fields: DEALS_FIELDS },
    }),
    listCategories(),
  ])

  // Sections are chosen on the server. The seed is today's Lusaka date, so the "random"
  // picks stay stable all day (no hydration mismatch) and rotate daily.
  const data = buildDealsData({
    products,
    categories: categories ?? [],
    seed: lusakaDate(),
    currencyCode: region.currency_code,
  })

  return <DealsTemplate {...data} />
}
