import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { getDailyDealsProducts } from "@lib/util/curated-products"
import DealsTemplate from "@modules/deals/templates/DealsTemplate"

export const revalidate = 0

export const metadata: Metadata = {
  title: "Current Offers",
  description: "Browse products with an active sale price.",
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

  // Fetch candidate products (up to 100 products)
  const {
    response: { products },
  } = await listProducts({
    countryCode,
    queryParams: { limit: 100 },
  })

  // Curate today's deals using the Date function seed
  const dealsProducts = getDailyDealsProducts(products, 12)
  return (
    <DealsTemplate
      dealsProducts={dealsProducts}
      allProducts={products}
      region={region}
    />
  )
}
