"use client"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSeason } from "themes/season-context"

export default function NavCategories({
  categories = [],
}: {
  categories?: HttpTypes.StoreProductCategory[]
}) {
  const theme = useSeason()
  const topCategories = categories
    .filter((category) => !category.parent_category && category.handle)
    .slice(0, 4)

  return (
    <>
      {theme.active && theme.phase?.navDealsLabel && (
        <LocalizedClientLink
          href="/seasonal-offers"
          className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--accent,#f59e0b)] transition-colors hover:bg-[var(--accent,#f59e0b)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
        >
          {theme.phase.navDealsLabel}
        </LocalizedClientLink>
      )}
      {topCategories.map((category) => (
        <LocalizedClientLink
          key={category.id}
          href={`/categories/${category.handle}`}
          className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
        >
          {category.name}
        </LocalizedClientLink>
      ))}
    </>
  )
}
