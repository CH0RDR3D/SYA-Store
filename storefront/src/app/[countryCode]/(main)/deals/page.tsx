import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { getRegion } from "@lib/data/regions"
import { buildDealsData, getLusakaDate } from "@modules/deals/lib/deals"
import DealsTemplate from "@modules/deals/templates/DealsTemplate"

export const revalidate = 0

export const metadata: Metadata = {
  title: "Deals & Gift Ideas",
  description: "Browse daily-curated product picks and gift ideas from SYA Store.",
}

type Params = {
  params: Promise<{
    countryCode: string
  }>
}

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
      queryParams: {
        limit: 100,
        fields:
          "id,title,handle,thumbnail,*variants,*variants.calculated_price,+variants.inventory_quantity,*variants.options,*options,*categories",
      },
    }),
    listCategories(),
  ])

  const deals = buildDealsData({
    products,
    categories: categories ?? [],
    seed: getLusakaDate(),
    currencyCode: region.currency_code,
  })

  return <DealsTemplate {...deals} />
}
