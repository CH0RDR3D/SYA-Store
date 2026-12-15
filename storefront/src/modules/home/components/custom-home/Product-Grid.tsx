"use client"

import Image from "next/image"
import { HttpTypes } from "@medusajs/types"
import { ArrowRight } from "lucide-react"
import { getProductPrice } from "@lib/util/get-product-price"
import { getProductSubtitle } from "@lib/util/product-subtitle"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import QuickAddButton from "@modules/products/components/product-actions/quick-add-button"
import { useSeason } from "themes/season-context"

interface ProductGridProps {
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
  title: string
  subtitle?: string
  accentColor?: "amber" | "violet" | "emerald"
  viewAllHref?: string
  limit?: number
}

export const ACCENT = {
  amber: {
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    link: "text-amber-700 group-hover:text-amber-600 dark:text-amber-300",
    ring: "ring-amber-500/30",
  },
  violet: {
    badge: "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    link: "text-violet-700 group-hover:text-violet-600 dark:text-violet-300",
    ring: "ring-violet-500/30",
  },
  emerald: {
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    link: "text-emerald-700 group-hover:text-emerald-600 dark:text-emerald-300",
    ring: "ring-emerald-500/30",
  },
}

function isNewProduct(product: HttpTypes.StoreProduct) {
  const metadata = product.metadata
  const markedInMetadata =
    metadata?.is_new === true || metadata?.badge === "new"
  const markedByTag = product.tags?.some((tag) => {
    const value = tag.value?.trim().toLowerCase()
    return value === "new" || value === "new-arrival" || value === "new-arrivals"
  })

  return markedInMetadata || Boolean(markedByTag)
}

function isLowStockProduct(
  product: HttpTypes.StoreProduct,
  threshold: number
) {
  const variants = product.variants ?? []
  if (variants.length === 0) {
    return false
  }

  return variants.every(
    (variant) =>
      variant.manage_inventory === true &&
      !variant.allow_backorder &&
      typeof variant.inventory_quantity === "number" &&
      variant.inventory_quantity > 0 &&
      variant.inventory_quantity <= threshold
  )
}

export function ProductCard({
  product,
  accentColor = "amber",
  showShopNow = true,
  ribbonLabel,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  accentColor?: "amber" | "violet" | "emerald"
  showShopNow?: boolean
  ribbonLabel?: string
}) {
  const theme = useSeason()
  const accent = ACCENT[accentColor]
  const cheapestPrice = product.id
    ? getProductPrice({ product }).cheapestPrice
    : null
  const calculatedVariantPrices = (product.variants ?? [])
    .map((variant) => variant.calculated_price?.calculated_amount)
    .filter(
      (amount): amount is number =>
        typeof amount === "number" && Number.isFinite(amount)
    )
  const hasVariantPriceRange = new Set(calculatedVariantPrices).size > 1
  const calculatedPrice = cheapestPrice?.calculated_price_number
  const originalPrice = cheapestPrice?.original_price_number
  const hasDeal =
    cheapestPrice?.price_type === "sale" &&
    typeof calculatedPrice === "number" &&
    typeof originalPrice === "number" &&
    originalPrice > calculatedPrice
  const newProduct = isNewProduct(product)
  const lowStock = isLowStockProduct(product, theme.lowStockThreshold)
  const badgeLabel = theme.badgeLabels
  const subtitle = getProductSubtitle(product)
  const hasPrice = Boolean(cheapestPrice?.calculated_price)
  const colorOption = product.options?.find((option) =>
    /\bcolou?r\b/i.test(option.title ?? "")
  )
  const colorValues = Array.from(
    new Set(
      (colorOption?.values ?? [])
        .map((optionValue) => optionValue.value?.trim())
        .filter((value): value is string => Boolean(value))
    )
  ).slice(0, 5)

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-within:ring-2 focus-within:ring-[var(--accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-inset"
        aria-label={`View ${product.title}${ribbonLabel ? `, ${ribbonLabel}` : ""}`}
      >
        <div className="relative m-2 aspect-square overflow-hidden rounded-xl border border-[var(--surface-border)] bg-[var(--bg-surface)]">
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt={product.title ?? "Product"}
              fill
              sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 260px"
              className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
              Image unavailable
            </div>
          )}
          {ribbonLabel && (
            <div className="absolute left-0 top-3 z-10" aria-hidden="true">
              <span className="relative inline-flex items-center bg-[var(--accent,#047857)] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                {ribbonLabel}
                <span className="absolute -bottom-1 left-0 h-0 w-0 border-r-[0.5rem] border-t-[0.5rem] border-r-transparent border-t-[var(--accent,#047857)]" />
              </span>
            </div>
          )}
          {theme.features.productBadges &&
            (hasDeal || newProduct || lowStock) && (
              <div
                className={`absolute left-2 ${ribbonLabel ? "top-11" : "top-2"} flex max-w-[calc(100%-1rem)] flex-wrap gap-1.5`}
                aria-label="Product highlights"
              >
                {hasDeal && (
                  <span className="rounded-full bg-[var(--badge-bg)] px-2.5 py-1 text-[10px] font-bold text-white">
                    {badgeLabel.deal}
                    {cheapestPrice?.percentage_diff
                      ? ` ${cheapestPrice.percentage_diff}%`
                      : ""}
                  </span>
                )}
                {newProduct && (
                  <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10px] font-bold text-white">
                    {badgeLabel.new}
                  </span>
                )}
                {lowStock && (
                  <span className="rounded-full bg-amber-600 px-2.5 py-1 text-[10px] font-bold text-white">
                    {badgeLabel.lowStock}
                  </span>
                )}
              </div>
            )}
        </div>
      </LocalizedClientLink>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
        <LocalizedClientLink
          href={`/products/${product.handle}`}
          className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[var(--text-primary)]">
            {product.title}
          </h3>
        </LocalizedClientLink>
        {subtitle && (
          <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-[var(--text-secondary)]">
            {subtitle}
          </p>
        )}
        {colorValues.length > 0 && (
          <ul
            aria-label={`Available ${colorOption?.title?.toLowerCase()} options`}
            className="mt-2 flex min-h-5 items-center gap-1.5"
          >
            {colorValues.map((value) => {
              const cssColor =
                /^#[\da-f]{3,8}$/i.test(value) || /^[a-z]+$/i.test(value)
                  ? value
                  : undefined
              return (
                <li
                  key={value}
                  aria-label={value}
                  title={value}
                  className="h-4 w-4 rounded-full border border-[var(--surface-border)]"
                  style={{
                    backgroundColor: cssColor ?? "var(--bg-surface)",
                  }}
                >
                  <span className="sr-only">{value}</span>
                </li>
              )
            })}
          </ul>
        )}

        <div className="mt-auto pt-3">
          <div className="flex min-h-12 flex-col justify-end">
            {hasPrice ? (
              <>
                <span
                  className="text-base font-bold text-[var(--text-primary)]"
                  aria-label={`${hasVariantPriceRange ? "From " : ""}${cheapestPrice?.calculated_price}`}
                >
                  {hasVariantPriceRange ? "From " : ""}
                  {cheapestPrice?.calculated_price}
                </span>
                {hasDeal && cheapestPrice?.original_price && (
                  <span className="text-xs text-[var(--text-muted)] line-through">
                    {cheapestPrice.original_price}
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs text-[var(--text-muted)]">
                Price unavailable
              </span>
            )}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2">
            {showShopNow && (
              <LocalizedClientLink
                href={`/products/${product.handle}`}
                className={`inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[var(--surface-border)] px-3 text-xs font-semibold transition hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${accent.link}`}
              >
                View details
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </LocalizedClientLink>
            )}
            <QuickAddButton product={product} />
          </div>
        </div>
      </div>
    </article>
  )
}

export default function ProductGrid({
  products,
  region,
  title,
  subtitle,
  accentColor = "amber",
  viewAllHref,
  limit,
}: ProductGridProps) {
  const accent = ACCENT[accentColor]
  const displayedProducts = limit ? products.slice(0, limit) : products

  return (
    <section
      className="overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] shadow-sm"
      aria-labelledby={`product-grid-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 px-4 pb-4 pt-5 sm:px-6 sm:pt-6">
        <div>
          <h2
            id={`product-grid-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
            className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
          )}
        </div>
        {viewAllHref && (
          <LocalizedClientLink
            href={viewAllHref}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${accent.badge}`}
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </LocalizedClientLink>
        )}
      </div>
      <div className="mx-4 h-px bg-[var(--surface-border)] sm:mx-6" />
      <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:gap-4 sm:p-5 lg:grid-cols-4">
        {displayedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            region={region}
            accentColor={accentColor}
          />
        ))}
      </div>
    </section>
  )
}
