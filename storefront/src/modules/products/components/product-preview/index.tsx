import { getProductsById } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { ProductCard } from "@modules/home/components/custom-home/Product-Grid"

export default async function ProductPreview({
  product,
  isFeatured,
  region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const [pricedProduct] = await getProductsById({
    ids: [product.id!],
    regionId: region.id,
  })

  return (
    <ProductCard
      product={pricedProduct ?? product}
      region={region}
      accentColor={isFeatured ? "emerald" : "amber"}
      showShopNow={false}
    />
  )
}
