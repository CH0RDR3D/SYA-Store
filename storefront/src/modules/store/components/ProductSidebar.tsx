import React from "react"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { getProductFacets } from "@lib/data/products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CategoryFilters from "./CategoryFilters"

interface ProductSidebarProps {
  countryCode: string
  activeCategoryId?: string
  activeCollectionId?: string
  activeTagValue?: string
  activeCategoryHandle?: string
  activeCollectionHandle?: string
  basePath?: string
  showAdvancedFilters?: boolean
}

export default async function ProductSidebar({
  countryCode,
  activeCategoryId,
  activeCollectionId,
  activeTagValue,
  activeCategoryHandle,
  activeCollectionHandle,
  basePath = "/store",
  showAdvancedFilters = false,
}: ProductSidebarProps) {
  // Fetch categories, collections and tags in parallel on the server
  const [categories, collectionsResult, facets] = await Promise.all([
    listCategories({ limit: 100 }),
    listCollections({ limit: 100 }),
    getProductFacets({ countryCode }),
  ])

  const collections = collectionsResult.collections ?? []
  const tags = facets.tags ?? []

  const cleanStr = (s?: string) => s?.toLowerCase().replace(/[^a-z0-9]/g, "") || ""

  // Resolve active category and collection IDs from handles if not directly provided
  let currentCategoryId = activeCategoryId
  if (!currentCategoryId && activeCategoryHandle) {
    const cleanTarget = cleanStr(activeCategoryHandle)
    const match = categories.find(
      (c) =>
        c.handle?.toLowerCase() === activeCategoryHandle.toLowerCase() ||
        c.name?.toLowerCase() === activeCategoryHandle.toLowerCase() ||
        (cleanTarget && cleanStr(c.handle) === cleanTarget) ||
        (cleanTarget && cleanStr(c.name) === cleanTarget)
    )
    if (match) currentCategoryId = match.id
  }

  let currentCollectionId = activeCollectionId
  if (!currentCollectionId && activeCollectionHandle) {
    const match = collections.find(
      (c) => c.handle?.toLowerCase() === activeCollectionHandle.toLowerCase()
    )
    if (match) currentCollectionId = match.id
  }

  // Helper to format tag labels
  const toLabel = (value: string) =>
    value
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ")

  return (
    <aside className="flex w-full flex-shrink-0 flex-col gap-4 pb-4 select-none lg:sticky lg:top-28 lg:gap-6 lg:pb-8">
      {/* Categories Section */}
      <div className="bg-[var(--bg-card)] border border-black/10 dark:border-white/10 rounded-2xl p-5 md:p-6 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4">
          Categories
        </h3>
        {/* On mobile, display as a horizontal scroll, on desktop as vertical list */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          <LocalizedClientLink
            href={basePath}
            className={`
              flex-shrink-0 px-3 py-2 text-xs font-medium rounded-xl transition duration-150 whitespace-nowrap
              ${!currentCategoryId && !currentCollectionId && !activeTagValue
                ? "text-amber-500 bg-amber-400/10 font-bold"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
              }
              focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none
            `}
          >
            All Products
          </LocalizedClientLink>

          {categories.map((category) => {
            // Only show top-level categories in the main list, children indented if active
            if (category.parent_category) return null
            const isActive = currentCategoryId === category.id

            return (
              <React.Fragment key={category.id}>
                <LocalizedClientLink
                  href={basePath === "/store" ? `/categories/${category.handle}` : `${basePath}?category=${category.handle}`}
                  className={`
                    flex-shrink-0 px-3 py-2 text-xs font-medium rounded-xl transition duration-150 whitespace-nowrap
                    ${isActive
                      ? "text-amber-500 bg-amber-400/10 font-bold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
                    }
                    focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none
                  `}
                >
                  {category.name}
                </LocalizedClientLink>

                {/* Subcategories (visible on desktop or if parent is active) */}
                {category.category_children && category.category_children.length > 0 && (
                  <div className="hidden flex-col ml-3 mt-1 gap-1.5 border-l border-black/5 pl-2 dark:border-white/5 lg:flex">
                    {category.category_children.map((child) => {
                      const isChildActive = currentCategoryId === child.id
                      return (
                        <LocalizedClientLink
                          key={child.id}
                          href={basePath === "/store" ? `/categories/${child.handle}` : `${basePath}?category=${child.handle}`}
                          className={`
                            px-2 py-1 text-[11px] font-medium rounded-lg transition duration-150
                            ${isChildActive
                              ? "text-amber-500 font-semibold"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }
                            focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none
                          `}
                        >
                          {child.name}
                        </LocalizedClientLink>
                      )
                    })}
                  </div>
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      {showAdvancedFilters && <CategoryFilters collections={collections} />}

      {/* Collections Section */}
      {!showAdvancedFilters && collections.length > 0 && (
        <div className="bg-[var(--bg-card)] border border-black/10 dark:border-white/10 rounded-2xl p-5 md:p-6 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4">
            Collections
          </h3>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            {collections.map((collection) => {
              const isActive = currentCollectionId === collection.id
              return (
                <LocalizedClientLink
                  key={collection.id}
                  href={basePath === "/store" ? `/collections/${collection.handle}` : `${basePath}?collection=${collection.handle}`}
                  className={`
                    flex-shrink-0 px-3 py-2 text-xs font-medium rounded-xl transition duration-150 whitespace-nowrap
                    ${isActive
                      ? "text-amber-500 bg-amber-400/10 font-bold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
                    }
                    focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none
                  `}
                >
                  {collection.title}
                </LocalizedClientLink>
              )
            })}
          </div>
        </div>
      )}

      {/* Tags Section */}
      {tags.length > 0 && (
        <div className="bg-[var(--bg-card)] border border-black/10 dark:border-white/10 rounded-2xl p-5 md:p-6 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4">
            Tags
          </h3>
          <div className="flex max-h-[200px] flex-wrap gap-2 overflow-y-auto pr-1 no-scrollbar lg:max-h-none">
            {tags.map((tag) => {
              const isActive = activeTagValue === tag
              return (
                <LocalizedClientLink
                  key={tag}
                  href={`${basePath}?tag=${encodeURIComponent(tag)}`}
                  className={`
                    px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider rounded-lg border transition duration-150
                    ${isActive
                      ? "border-amber-400/40 bg-amber-400/10 text-amber-500 font-bold"
                      : "border-black/5 dark:border-white/5 text-[var(--text-secondary)] bg-[var(--bg-surface)] hover:border-black/10 dark:hover:border-white/10 hover:text-[var(--text-primary)]"
                    }
                    focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none
                  `}
                >
                  {toLabel(tag)}
                </LocalizedClientLink>
              )
            })}
          </div>
        </div>
      )}
    </aside>
  )
}
