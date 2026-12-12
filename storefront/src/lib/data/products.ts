"use server"

import {
  getDailyCuratedProducts,
  getDailyDealsProducts,
} from "@lib/util/curated-products"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { sortProducts } from "@lib/util/sort-products"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { getRegion, retrieveRegion } from "./regions"

type ProductListQueryParams = (HttpTypes.FindParams &
  HttpTypes.StoreProductListParams) & {
  options?: string[]
  option_value_id?: string | string[]
  min_price?: number | string
  max_price?: number | string
  in_stock?: boolean | string
  discount?: boolean | string
}

const getMedusaBackendUrl = () =>
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"

const getPublishableApiKey = () =>
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

const appendSearchParams = (
  searchParams: URLSearchParams,
  query: Record<string, unknown>
) => {
  Object.entries(query).forEach(([key, value]) => {
    if (value == null || value === "") {
      return
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item != null && item !== "") {
          searchParams.append(key, String(item))
        }
      })
      return
    }

    searchParams.set(key, String(value))
  })
}

const fetchStoreProducts = async <T,>(
  query: Record<string, unknown>,
  revalidate = 300
) => {
  const url = new URL(`${getMedusaBackendUrl()}/store/products`)
  appendSearchParams(url.searchParams, query)

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: getPublishableApiKey()
      ? {
          "x-publishable-api-key": getPublishableApiKey(),
        }
      : undefined,
    next: { revalidate, tags: ["products"] },
    cache: "force-cache",
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status}`)
  }

  return (await response.json()) as T
}

/**
 * Fetch a paginated list of products from Medusa.
 *
 * Price bounds are applied locally because the storefront supports them across
 * Medusa versions. Medusa's `q` parameter is sent to the Store API directly.
 */
export const listProducts = async ({
  pageParam = 1,
  queryParams,
  countryCode,
  regionId,
}: {
  pageParam?: number
  queryParams?: ProductListQueryParams
  countryCode?: string
  regionId?: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: ProductListQueryParams
}> => {
  const defaultRegionCode = process.env.NEXT_PUBLIC_DEFAULT_REGION || "zm"
  const targetCountryCode = countryCode || (!regionId ? defaultRegionCode : undefined)

  if (!targetCountryCode && !regionId) {
    throw new Error("Country code or region ID is required")
  }

  const limit = queryParams?.limit || 12
  const _pageParam = Math.max(pageParam, 1)
  const offset = _pageParam === 1 ? 0 : (_pageParam - 1) * limit

  let region: HttpTypes.StoreRegion | undefined | null

  if (targetCountryCode) {
    region = await getRegion(targetCountryCode)
  } else {
    region = await retrieveRegion(regionId!)
  }

  if (!region) {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
    }
  }

  // Strip params unsupported by Medusa v2 /store/products before sending
  const {
    min_price: _min,
    max_price: _max,
    in_stock: _inStock,
    discount: _discount,
    q,
    ...backendQueryParams
  } = (queryParams || {}) as any

  try {
    const { products, count } = await fetchStoreProducts<{
      products: HttpTypes.StoreProduct[]
      count: number
    }>({
      limit,
      offset,
      region_id: region.id,
      fields:
        "*,*variants.calculated_price,+variants.inventory_quantity,*variants.images,*variants.options,+metadata,+tags,*variants.prices,*categories,+collection_id,*collection",
      ...backendQueryParams,
    })

    const nextPage = count > offset + limit ? pageParam + 1 : null

    return {
      response: {
        products: products ?? [],
        count: count ?? 0,
      },
      nextPage,
      queryParams,
    }
  } catch {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
      queryParams,
    }
  }
}

/**
 * Fetch up to 100 products, apply search + price-range filtering in-process,
 * sort, then paginate — all on the server (Next.js Server Action).
 *
 * Price comparison uses variant.calculated_price.calculated_amount (set when
 * region_id is sent to the backend) with a fallback to variant.prices matched
 * by region_id or currency_code.
 */
export const listProductsWithSort = async ({
  page = 1,
  queryParams,
  sortBy = "created_at",
  countryCode,
  optionValueIds,
  q,
  tag,
  category,
}: {
  page?: number
  queryParams?: ProductListQueryParams
  sortBy?: SortOptions
  countryCode: string
  optionValueIds?: OptionValueIds
  q?: string
  tag?: string
  category?: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: ProductListQueryParams
}> => {
  const limit = queryParams?.limit || 12
  const optionFilters = Array.from(
    new Set((optionValueIds || []).filter(Boolean))
  ) as string[]

  // Resolve the region so we can match prices by region_id / currency_code
  const region = await getRegion(countryCode)

  const {
    response: { products },
  } = await listProducts({
    pageParam: 1,
    queryParams: {
      ...queryParams,
      ...(optionFilters.length ? { option_value_id: optionFilters } : {}),
      ...(q?.trim() ? { q: q.trim() } : {}),
      limit: 100,
    },
    countryCode,
  })

  let filtered = products

  // ── Helper to normalize strings for forgiving matching ────────────────────────
  const cleanStr = (s?: string | null) => s?.toLowerCase().replace(/[^a-z0-9]/g, "") || ""

  // ── Search filter ────────────────────────────────────────────────────────────
  const search = (q || (queryParams as any)?.q || "").trim().toLowerCase()
  const cleanSearch = cleanStr(search)
  if (search) {
    filtered = filtered.filter((p) => {
      const matchTitle = p.title?.toLowerCase().includes(search) || (cleanSearch && cleanStr(p.title).includes(cleanSearch))
      const matchDesc = p.description?.toLowerCase().includes(search) || (cleanSearch && cleanStr(p.description).includes(cleanSearch))
      const matchSubtitle = p.subtitle?.toLowerCase().includes(search)
      const matchHandle = p.handle?.toLowerCase().includes(search) || (cleanSearch && cleanStr(p.handle).includes(cleanSearch))
      const matchCollection = p.collection?.title?.toLowerCase().includes(search)
      const matchTags = p.tags?.some((t) => t.value?.toLowerCase().includes(search) || (cleanSearch && cleanStr(t.value).includes(cleanSearch)))
      const matchCats = p.categories?.some((c) => 
        c.name?.toLowerCase().includes(search) || 
        c.handle?.toLowerCase().includes(search) ||
        (cleanSearch && cleanStr(c.name).includes(cleanSearch)) || 
        (cleanSearch && cleanStr(c.handle).includes(cleanSearch))
      )
      return (
        matchTitle ||
        matchDesc ||
        matchSubtitle ||
        matchHandle ||
        matchCollection ||
        matchTags ||
        matchCats
      )
    })
  }

  const normalizedTag = tag?.trim().toLowerCase()
  if (normalizedTag) {
    filtered = filtered.filter((product) =>
      product.tags?.some(
        (productTag) => productTag.value?.trim().toLowerCase() === normalizedTag
      )
    )
  }

  const normalizedCategory = category?.trim().toLowerCase()
  const cleanedCategory = cleanStr(category)
  if (normalizedCategory) {
    filtered = filtered.filter((product) =>
      product.categories?.some((productCategory) => {
        const handle = productCategory.handle?.trim().toLowerCase()
        const name = productCategory.name?.trim().toLowerCase()
        const cleanHandle = cleanStr(productCategory.handle)
        const cleanName = cleanStr(productCategory.name)

        return (
          handle === normalizedCategory ||
          name === normalizedCategory ||
          (cleanedCategory && cleanHandle === cleanedCategory) ||
          (cleanedCategory && cleanName === cleanedCategory) ||
          (cleanedCategory.length >= 4 && cleanHandle.includes(cleanedCategory)) ||
          (cleanedCategory.length >= 4 && cleanedCategory.includes(cleanHandle)) ||
          (cleanedCategory.length >= 4 && cleanName.includes(cleanedCategory)) ||
          (cleanedCategory.length >= 4 && cleanedCategory.includes(cleanName))
        )
      })
    )
  }

  // ── ID-based filtering (category_id, collection_id, tag_id) ─────────────────
  const categoryIdParam = (queryParams as any)?.category_id || (queryParams as any)?.categoryId
  if (categoryIdParam) {
    const categoryIds = Array.isArray(categoryIdParam) ? categoryIdParam : [categoryIdParam]
    filtered = filtered.filter((product) =>
      product.categories?.some((c) =>
        categoryIds.includes(c.id) ||
        (c.parent_category_id && categoryIds.includes(c.parent_category_id))
      )
    )
  }

  const collectionIdParam = (queryParams as any)?.collection_id || (queryParams as any)?.collectionId
  if (collectionIdParam) {
    const collectionIds = Array.isArray(collectionIdParam) ? collectionIdParam : [collectionIdParam]
    filtered = filtered.filter((product) =>
      product.collection_id && collectionIds.includes(product.collection_id)
    )
  }

  const tagIdParam = (queryParams as any)?.tag_id || (queryParams as any)?.tagId
  if (tagIdParam) {
    const tagIds = Array.isArray(tagIdParam) ? tagIdParam : [tagIdParam]
    filtered = filtered.filter((product) =>
      product.tags?.some((t) => tagIds.includes(t.id))
    )
  }

  // ── Price range filter ───────────────────────────────────────────────────────
  // min_price / max_price are expressed in the region's currency unit (e.g. ZMW).
  // The calculated_amount returned by Medusa is already in that unit when
  // region_id is included in the request.
  const rawMin = (queryParams as any)?.min_price
  const rawMax = (queryParams as any)?.max_price
  const minPrice = rawMin != null && rawMin !== "" ? Number(rawMin) : null
  const maxPrice = rawMax != null && rawMax !== "" ? Number(rawMax) : null

  if (minPrice !== null || maxPrice !== null) {
    filtered = filtered.filter((p) => {
      // Collect all numeric prices for this product's variants in the active region
      const variantPrices: number[] = (p.variants || []).flatMap((v) => {
        const calc = (v as any)?.calculated_price?.calculated_amount
        if (typeof calc === "number") return [calc]

        // Fallback: match against variant.prices by region or currency
        const prices: any[] = (v as any)?.prices ?? []
        const match = prices.find(
          (pr) =>
            pr.region_id === region?.id ||
            pr.currency_code?.toLowerCase() === region?.currency_code?.toLowerCase()
        )
        return typeof match?.amount === "number" ? [match.amount] : []
      })

      // Products with no resolvable price are included (conservative default)
      if (variantPrices.length === 0) return true

      // Compare the cheapest variant price against the requested range
      const cheapest = Math.min(...variantPrices)
      if (minPrice !== null && cheapest < minPrice) return false
      if (maxPrice !== null && cheapest > maxPrice) return false
      return true
    })
  }

  if ((queryParams as any)?.in_stock === true || (queryParams as any)?.in_stock === "true") {
    filtered = filtered.filter((product) =>
      product.variants?.some(
        (variant) =>
          typeof variant.inventory_quantity === "number" &&
          variant.inventory_quantity > 0
      )
    )
  }

  if ((queryParams as any)?.discount === true || (queryParams as any)?.discount === "true") {
    filtered = filtered.filter((product) =>
      product.variants?.some((variant) => {
        const prices = variant.calculated_price
        return (
          typeof prices?.original_amount === "number" &&
          typeof prices.calculated_amount === "number" &&
          prices.original_amount > prices.calculated_amount
        )
      })
    )
  }

  // ── Sort & paginate ──────────────────────────────────────────────────────────
  const sortedProducts = sortProducts(filtered, sortBy)

  const safePage = Math.max(page, 1)
  const offset = (safePage - 1) * limit
  const filteredCount = sortedProducts.length
  const nextPage = filteredCount > offset + limit ? safePage + 1 : null
  const paginatedProducts = sortedProducts.slice(offset, offset + limit)

  return {
    response: {
      products: paginatedProducts,
      count: filteredCount,
    },
    nextPage,
    queryParams,
  }
}

export const getProductsList = listProducts

export const getProductsListWithSort = listProductsWithSort

export const getProductByHandle = async (
  handle: string,
  regionId: string
): Promise<HttpTypes.StoreProduct | null> => {
  try {
    const { products } = await fetchStoreProducts<{
      products: HttpTypes.StoreProduct[]
      count: number
    }>({
      handle,
      region_id: regionId,
      limit: 1,
      fields:
        "*,*variants.calculated_price,+variants.inventory_quantity,*variants.images,*variants.options,+metadata,+tags,*variants.prices,*collection,*categories,*images",
    })

    return products?.[0] ?? null
  } catch {
    return null
  }
}

export const getProductsById = async ({
  ids,
  regionId,
}: {
  ids: string[]
  regionId: string
}): Promise<HttpTypes.StoreProduct[]> => {
  if (!ids.length) {
    return []
  }

  // If a single ID is requested, fetch directly using the v2 single product endpoint
  if (ids.length === 1) {
    const id = ids[0]
    const baseUrl = getMedusaBackendUrl()
    const url = new URL(`${baseUrl}/store/products/${id}`)
    if (regionId) {
      url.searchParams.set("region_id", regionId)
    }
    url.searchParams.set(
      "fields",
      "*,*variants.calculated_price,+variants.inventory_quantity,*variants.images,*variants.options,+metadata,+tags,*variants.prices,*categories"
    )

    try {
      const response = await fetch(url.toString(), {
        method: "GET",
        headers: getPublishableApiKey()
          ? {
              "x-publishable-api-key": getPublishableApiKey(),
            }
          : undefined,
        next: { revalidate: 300, tags: ["products"] },
        cache: "force-cache",
      })

      if (response.ok) {
        const data = (await response.json()) as { product?: HttpTypes.StoreProduct }
        if (data.product) {
          return [data.product]
        }
      }
    } catch (e) {
      console.error(`Failed to fetch product by id: ${id}`, e)
    }
  }

  const { response } = await listProducts({
    regionId,
    queryParams: {
      id: ids,
      limit: ids.length,
    },
  })

  const productsById = new Map(response.products.map((product) => [product.id, product]))

  return ids
    .map((id) => productsById.get(id))
    .filter(Boolean) as HttpTypes.StoreProduct[]
}

export const getProductFacets = async ({
  countryCode,
  ids,
}: {
  countryCode: string
  ids?: string[]
}) => {
  const { response } = await listProducts({
    countryCode,
    queryParams: {
      limit: ids?.length ? Math.max(ids.length, 12) : 100,
      ...(ids?.length ? { id: ids } : {}),
    },
  })

  const tags = Array.from(
    new Set(
      response.products
        .flatMap((product) => product.tags?.map((tag) => tag.value?.trim()) ?? [])
        .filter(Boolean)
    )
  ) as string[]

  const categories = Array.from(
    new Set(
      response.products
        .flatMap(
          (product) =>
            product.categories?.map((category) => category.handle?.trim()) ?? []
        )
        .filter(Boolean)
    )
  ) as string[]

  return {
    tags,
    categories,
  }
}

export const getDailyCuratedProductIds = async ({
  countryCode,
  kind,
  count = 12,
}: {
  countryCode: string
  kind: "editors-pick" | "todays-deals"
  count?: number
}) => {
  const {
    response: { products },
  } = await listProducts({
    countryCode,
    queryParams: {
      limit: 100,
    },
  })

  const curatedProducts =
    kind === "todays-deals"
      ? getDailyDealsProducts(products, count)
      : getDailyCuratedProducts(products, count, kind)

  return curatedProducts.map((product) => product.id).filter(Boolean) as string[]
}
