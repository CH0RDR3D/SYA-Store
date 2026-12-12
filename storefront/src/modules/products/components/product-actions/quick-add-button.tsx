"use client"

import { Fragment, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Dialog, Transition } from "@headlessui/react"
import { isEqual } from "lodash"
import { ArrowRight, Plus, ShoppingCart, X } from "lucide-react"
import type { HttpTypes } from "@medusajs/types"
import { addToCart } from "@lib/data/cart"
import { dispatchCartAdded } from "@lib/events/cart-added"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { useSeason } from "themes/season-context"

type QuickAddVariant = Pick<
  HttpTypes.StoreProductVariant,
  "id" | "manage_inventory" | "allow_backorder" | "inventory_quantity" | "options"
>

export type QuickAddProduct = Pick<
  HttpTypes.StoreProduct,
  "title" | "handle" | "options"
> & {
  variants?: QuickAddVariant[] | null
}

export default function QuickAddButton({
  product,
}: {
  product: QuickAddProduct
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

  if (
    !countryCode ||
    variants.length === 0 ||
    (variants.length > 1 && !product.options?.length)
  ) {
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
    variant: QuickAddVariant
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
