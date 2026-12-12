import React, { Suspense } from "react"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCategoryByHandle } from "@lib/data/categories"
import { getRegion } from "@lib/data/regions"
import { listProducts } from "@lib/data/products"
import { listCollections } from "@lib/data/collections"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductSidebar from "@modules/store/components/ProductSidebar"
import SortDropdown from "@modules/store/components/SortDropdown"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { LayoutGrid } from "lucide-react"

type Props = {
  params: Promise<{ category: string[]; countryCode: string }>
  searchParams: Promise<{
    page?: string
    sortBy?: SortOptions
    min_price?: string
    max_price?: string
    collection_id?: string
    in_stock?: string
    discount?: string
  }>
}

const parsePrice = (value?: string) => {
  if (!value) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

const getCategoryImage = (metadata?: Record<string, unknown> | null) => {
  const candidate = metadata?.thumbnail ?? metadata?.image
  return typeof candidate === "string" && candidate.trim()
    ? candidate
    : undefined
}

const getCategoryDescription = (description?: string | null) => {
  if (!description) return undefined

  return Array.from(description)
    .filter((character) => {
      const codePoint = character.codePointAt(0) ?? 0
      return !(
        (codePoint >= 0x1f000 && codePoint <= 0x1faff) ||
        (codePoint >= 0x2600 && codePoint <= 0x27bf)
      )
    })
    .join("")
    .replace(/\uFE0F/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const { product_categories } = await getCategoryByHandle(params.category)

  if (!product_categories?.length) {
    notFound()
  }

  const category = product_categories[product_categories.length - 1]

  return {
    title: `${category.name} | SYA Store`,
    description: category.description || `${category.name} category`,
  }
}

export default async function CategoryPage(props: Props) {
  const params = await props.params
  const searchParams = await props.searchParams
  const countryCode = params.countryCode
  const { product_categories } = await getCategoryByHandle(params.category)

  if (!product_categories?.length) {
    notFound()
  }

  const category = product_categories[product_categories.length - 1]
  const parents = product_categories.slice(0, product_categories.length - 1)
  const [region, collectionsResult, productResult] = await Promise.all([
    getRegion(countryCode),
    listCollections({ limit: 100 }),
    listProducts({
      countryCode,
      queryParams: { category_id: [category.id], limit: 1 },
    }),
  ])

  if (!region) {
    notFound()
  }

  const categoryCount = productResult.response.count
  const minPrice = parsePrice(searchParams.min_price)
  const maxPrice = parsePrice(searchParams.max_price)
  const collections = collectionsResult.collections ?? []
  const children = category.category_children ?? []
  const description = getCategoryDescription(category.description)
  const productCountLabel =
    categoryCount >= 100 ? "100+ products" : `${categoryCount} products`

  return (
    <div className="min-h-screen bg-[var(--bg-base)] py-6 sm:py-10">
      <div className="content-container">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]"
        >
          <LocalizedClientLink
            href="/categories"
            className="rounded-sm hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
          >
            Categories
          </LocalizedClientLink>
          {parents.map((parent) => (
            <React.Fragment key={parent.id}>
              <span aria-hidden="true">/</span>
              <LocalizedClientLink
                href={`/categories/${parent.handle}`}
                className="rounded-sm hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
              >
                {parent.name}
              </LocalizedClientLink>
            </React.Fragment>
          ))}
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[var(--text-primary)]" aria-current="page">
            {category.name}
          </span>
        </nav>

        <header className="mb-6 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-6 shadow-sm sm:mb-8 sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="mb-2 text-sm font-semibold text-[var(--accent,#f59e0b)]">
                {productCountLabel}
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {category.name}
              </h1>
              {description && (
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)] sm:text-base">
                  {description}
                </p>
              )}
            </div>
            <div className="w-full sm:w-auto">
              <SortDropdown sortBy={searchParams.sortBy || "created_at"} />
            </div>
          </div>
        </header>

        {children.length > 0 && (
          <section aria-labelledby="subcategory-heading" className="mb-7">
            <h2
              id="subcategory-heading"
              className="mb-3 text-lg font-semibold text-[var(--text-primary)]"
            >
              Shop by subcategory
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {children.map((child) => {
                const image =
                  getCategoryImage(
                    child.metadata as Record<string, unknown> | null | undefined
                  ) ??
                  child.products?.find((product) => product.thumbnail)
                    ?.thumbnail
                return (
                  <LocalizedClientLink
                    key={child.id}
                    href={`/categories/${child.handle}`}
                    className="group overflow-hidden rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] transition hover:-translate-y-0.5 hover:border-[var(--brand-accent,#fbbf24)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-[var(--bg-surface)]">
                      {image ? (
                        <img
                          src={image}
                          alt=""
                          width={320}
                          height={180}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      ) : (
                        <div
                          className="flex h-full items-center justify-center text-[var(--text-muted)]"
                          aria-hidden="true"
                        >
                          <LayoutGrid className="h-7 w-7" />
                        </div>
                      )}
                    </div>
                    <span className="block px-3 py-3 text-sm font-semibold text-[var(--text-primary)]">
                      {child.name}
                    </span>
                  </LocalizedClientLink>
                )
              })}
            </div>
          </section>
        )}

        <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
          <Suspense
            fallback={
              <aside
                className="min-h-24 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 motion-reduce:animate-none lg:min-h-96"
                aria-busy="true"
                aria-label="Loading category filters"
              >
                <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-surface)] motion-reduce:animate-none" />
                <div className="mt-3 h-10 animate-pulse rounded-lg bg-[var(--bg-surface)] motion-reduce:animate-none" />
              </aside>
            }
          >
            <ProductSidebar
              countryCode={countryCode}
              activeCategoryId={category.id}
              showAdvancedFilters
            />
          </Suspense>

          <section className="min-w-0">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--surface-border)] pb-3">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Products in {category.name}
              </h2>
            </div>
            <Suspense
              fallback={
                <div aria-busy="true" aria-label="Loading products">
                  <SkeletonProductGrid />
                </div>
              }
            >
              <PaginatedProducts
                page={1}
                sortBy={searchParams.sortBy || "created_at"}
                categoryId={category.id}
                collectionId={searchParams.collection_id}
                minPrice={minPrice}
                maxPrice={maxPrice}
                inStock={searchParams.in_stock === "true"}
                discount={searchParams.discount === "true"}
                countryCode={countryCode}
                shuffle={false}
                loadMore
              />
            </Suspense>
          </section>
        </div>
      </div>
    </div>
  )
}
