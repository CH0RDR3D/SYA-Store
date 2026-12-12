import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import ProductSidebar from "@modules/store/components/ProductSidebar"
import SortDropdown from "@modules/store/components/SortDropdown"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

import PaginatedProducts from "./paginated-products"

const StoreTemplate = ({
  sortBy,
  query,
  page,
  tag,
  category,
  countryCode,
}: {
  sortBy?: SortOptions
  query?: string
  page?: string
  tag?: string
  category?: string
  countryCode: string
}) => {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  return (
    <div
      className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(220px,280px)_minmax(0,1fr)] lg:gap-10 lg:px-8"
      data-testid="category-container"
    >
      <Suspense
        fallback={
          <aside
            className="grid min-h-24 grid-cols-2 gap-3 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 motion-reduce:animate-none lg:min-h-96 lg:grid-cols-1"
            aria-busy="true"
            aria-label="Loading shop filters"
          >
            <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-surface)] motion-reduce:animate-none" />
            <div className="h-10 animate-pulse rounded-lg bg-[var(--bg-surface)] motion-reduce:animate-none" />
          </aside>
        }
      >
        {/* @ts-ignore async server value */}
        <ProductSidebar
          countryCode={countryCode}
          activeCategoryHandle={category}
          activeTagValue={tag}
        />
      </Suspense>
      <section className="min-w-0">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--surface-border)] pb-4 sm:mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl" data-testid="store-page-title">
            All Products
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Browse the store and refine your results.
            </p>
          </div>
          <SortDropdown sortBy={sort} />
        </div>
        <Suspense
          fallback={
            <div aria-busy="true" aria-label="Loading products">
              <SkeletonProductGrid />
            </div>
          }
        >
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            tag={tag}
            category={category}
            query={query}
            countryCode={countryCode}
          />
        </Suspense>
      </section>
    </div>
  )
}

export default StoreTemplate
