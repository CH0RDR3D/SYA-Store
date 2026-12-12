"use client"

import React, { Fragment, useState } from "react"
import Image from "next/image"
import { HttpTypes } from "@medusajs/types"
import { useParams, useRouter } from "next/navigation"
import { Dialog, Transition } from "@headlessui/react"
import { isEqual } from "lodash"
import { ArrowRight, Plus, ShoppingCart, X } from "lucide-react"
import { addToCart } from "@lib/data/cart"
import { dispatchCartAdded } from "@lib/events/cart-added"
import { getProductPrice } from "@lib/util/get-product-price"
import { getProductSubtitle } from "@lib/util/product-subtitle"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSeason } from "themes/season-context"
import OptionSelect from "@modules/products/components/product-actions/option-select"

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

function QuickAddButton({
  product,
}: {
  product: HttpTypes.StoreProduct
}) {
  const router = useRouter()
  const params = useParams()
  const theme = useSeason()
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string | undefined>
  >({})
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState("")
  const variants = product.variants ?? []
  const countryCode =
    typeof params?.countryCode === "string" ? params.countryCode : undefined

  if (!theme.features.quickAdd) {
    return null
  }

  if (!countryCode || variants.length === 0) {
    return (
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--surface-border)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent,#f59e0b)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
      >
        View product
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </LocalizedClientLink>
    )
  }

  const variantOptions = (
    variant: HttpTypes.StoreProductVariant
  ): Record<string, string> =>
    (variant.options ?? []).reduce<Record<string, string>>((result, value) => {
      if (value.option?.title && value.value) {
        result[value.option.title] = value.value
      }
      return result
    }, {})
  const hasMultipleVariants = variants.length > 1
  const variant =
    variants.length === 1
      ? variants[0]
      : variants.find((candidate) =>
          isEqual(variantOptions(candidate), selectedOptions)
        )

  const inStock = variant
    ? !variant.manage_inventory ||
      variant.allow_backorder ||
      (typeof variant.inventory_quantity === "number" &&
        variant.inventory_quantity > 0)
    : false

  const handleQuickAdd = async () => {
    if (!variant || !countryCode || !inStock) return

    setError("")
    setIsAdding(true)
    try {
      await addToCart({
        variantId: variant.id,
        quantity: 1,
        countryCode,
      })
      dispatchCartAdded(product.title ?? "Product")
      setIsPickerOpen(false)
      router.refresh()
    } catch (caughtError) {
      console.error("Failed to add product to cart", caughtError)
      setError("Could not add this item. Please try again.")
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="min-w-0">
      {hasMultipleVariants ? (
        <button
          type="button"
          onClick={() => setIsPickerOpen(true)}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--surface-border)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-accent,#fbbf24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
          aria-label={`Choose options for ${product.title}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Choose options
        </button>
      ) : (
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!inStock || isAdding}
          className="season-quick-add inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-accent,#fbbf24)] px-3 text-xs font-bold text-[var(--brand-accent-fg,#111827)] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none"
          aria-label={
            inStock
              ? `Add ${product.title} to cart`
              : `${product.title} is out of stock`
          }
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          {isAdding ? "Adding" : inStock ? "Add to cart" : "Out of stock"}
        </button>
      )}
      {error && (
        <p className="mt-1 text-xs text-red-700 dark:text-red-300" role="alert">
          {error}
        </p>
      )}
      {hasMultipleVariants && (
        <Transition appear show={isPickerOpen} as={Fragment}>
          <Dialog
            as="div"
            className="relative z-[100]"
            onClose={() => setIsPickerOpen(false)}
          >
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-150 motion-reduce:duration-0"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-100 motion-reduce:duration-0"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black/50" />
            </Transition.Child>
            <div className="fixed inset-0 overflow-y-auto p-4">
              <div className="flex min-h-full items-center justify-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-150 motion-reduce:duration-0"
                  enterFrom="translate-y-2 opacity-0"
                  enterTo="translate-y-0 opacity-100"
                  leave="ease-in duration-100 motion-reduce:duration-0"
                  leaveFrom="translate-y-0 opacity-100"
                  leaveTo="translate-y-2 opacity-0"
                >
                  <Dialog.Panel className="w-full max-w-md rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 shadow-2xl">
                    <div className="mb-5 flex items-start justify-between gap-4">
                      <div>
                        <Dialog.Title className="text-base font-semibold text-[var(--text-primary)]">
                          Choose product options
                        </Dialog.Title>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {product.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsPickerOpen(false)}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                        aria-label="Close option picker"
                      >
                        <X className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-5">
                      {(product.options ?? []).map((option) => (
                        <OptionSelect
                          key={option.id}
                          option={option}
                          current={
                            selectedOptions[option.title ?? ""] ?? undefined
                          }
                          updateOption={(title, value) =>
                            setSelectedOptions((current) => ({
                              ...current,
                              [title]: value,
                            }))
                          }
                          title={option.title ?? "Option"}
                          disabled={isAdding}
                        />
                      ))}
                    </div>

                    {!variant && (
                      <p className="mt-4 text-sm text-[var(--text-secondary)]" role="status">
                        Choose a value for each required option to continue.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleQuickAdd}
                      disabled={!variant || !inStock || isAdding}
                      className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-accent,#fbbf24)] px-4 text-sm font-semibold text-[var(--brand-accent-fg,#111827)] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)] disabled:cursor-not-allowed disabled:opacity-55"
                      aria-label={
                        !variant
                          ? "Choose options before adding to cart"
                          : !inStock
                          ? "Selected option is out of stock"
                          : `Add ${product.title} to cart`
                      }
                    >
                      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                      {!variant
                        ? "Choose options"
                        : !inStock
                        ? "Out of stock"
                        : isAdding
                        ? "Adding"
                        : "Add to cart"}
                    </button>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
      )}
    </div>
  )
}

export function ProductCard({
  product,
  accentColor = "amber",
  showShopNow = true,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  accentColor?: "amber" | "violet" | "emerald"
  showShopNow?: boolean
}) {
  const theme = useSeason()
  const accent = ACCENT[accentColor]
  const cheapestPrice = product.id
    ? getProductPrice({ product }).cheapestPrice
    : null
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
        aria-label={`View ${product.title}`}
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
          {theme.features.productBadges &&
            (hasDeal || newProduct || lowStock) && (
              <div
                className="absolute left-2 top-2 flex max-w-[calc(100%-1rem)] flex-wrap gap-1.5"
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
                  aria-label={`${product.variants && product.variants.length > 1 ? "From " : ""}${cheapestPrice?.calculated_price}`}
                >
                  {product.variants && product.variants.length > 1 ? "From " : ""}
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
