import { getProductsListWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { SessionShuffledProductGrid, ProductGridWithoutShuffle } from "@modules/store/components/session-shuffled-product-grid"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

const PRODUCT_LIMIT = 12

type PaginatedProductsParams = {
  limit: number
  collection_id?: string[]
  category_id?: string[]
  id?: string[]
  order?: string
  min_price?: number
  max_price?: number
  in_stock?: boolean
  discount?: boolean
}

export default async function PaginatedProducts({
  sortBy,
  page,
  collectionId,
  categoryId,
  category,
  tag,
  query,
  minPrice,
  maxPrice,
  inStock,
  discount,
  productsIds,
  countryCode,
  shuffle = true,
  loadMore = false,
}: {
  sortBy?: SortOptions
  page: number
  collectionId?: string
  categoryId?: string
  category?: string
  tag?: string
  query?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  discount?: boolean
  productsIds?: string[]
  countryCode: string
  shuffle?: boolean
  loadMore?: boolean
}) {
  const queryParams: PaginatedProductsParams = {
    limit: 100,
  }

  if (collectionId) {
    queryParams["collection_id"] = [collectionId]
  }

  if (minPrice !== undefined) queryParams["min_price"] = minPrice
  if (maxPrice !== undefined) queryParams["max_price"] = maxPrice
  if (inStock) queryParams["in_stock"] = true
  if (discount) queryParams["discount"] = true

  if (categoryId) {
    queryParams["category_id"] = [categoryId]
  }

  if (productsIds) {
    queryParams["id"] = productsIds
  }

  if (sortBy === "created_at") {
    queryParams["order"] = "created_at"
  }

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  let {
    response: { products, count },
  } = await getProductsListWithSort({
    page: 1,
    queryParams,
    sortBy,
    tag,
    category,
    q: query,
    countryCode,
  })

  const totalPages = Math.ceil(Math.min(count, products.length) / PRODUCT_LIMIT)

  return (
    <>
      {shuffle ? (
        <SessionShuffledProductGrid
          products={products}
          region={region}
          page={page}
          totalPages={totalPages}
          storageKey={[collectionId || "all", categoryId || "all", tag || "all", category || "all", minPrice ?? "min", maxPrice ?? "max", inStock ?? "stock", discount ?? "discount", sortBy || "created_at"].join(":")}
        />
      ) : (
        <ProductGridWithoutShuffle
          products={products}
          region={region}
          page={page}
          totalPages={totalPages}
          loadMore={loadMore}
        />
      )}
    </>
  )
}
