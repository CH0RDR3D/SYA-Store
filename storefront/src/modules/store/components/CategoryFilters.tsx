"use client"

import { HttpTypes } from "@medusajs/types"
import { SlidersHorizontal, X } from "lucide-react"
import {
  FormEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

type CategoryFiltersProps = {
  collections: HttpTypes.StoreCollection[]
}

const filterKeys = ["min_price", "max_price", "collection_id", "in_stock", "discount"]

export default function CategoryFilters({
  collections,
}: CategoryFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)
  const [minPrice, setMinPrice] = useState(searchParams.get("min_price") ?? "")
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max_price") ?? "")
  const [collectionId, setCollectionId] = useState(
    searchParams.get("collection_id") ?? ""
  )
  const [filterError, setFilterError] = useState("")
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLElement>(null)

  useEffect(() => {
    setMinPrice(searchParams.get("min_price") ?? "")
    setMaxPrice(searchParams.get("max_price") ?? "")
    setCollectionId(searchParams.get("collection_id") ?? "")
  }, [searchParams])

  useEffect(() => {
    if (!isOpen) return

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const frame = window.requestAnimationFrame(() =>
      closeButtonRef.current?.focus()
    )
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        setIsOpen(false)
        return
      }

      if (event.key !== "Tab") return

      const focusable = Array.from(
        sheetRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter((element) => element.getClientRects().length > 0)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!first || !last) {
        event.preventDefault()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [isOpen])

  const updateQuery = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    next.delete("page")
    const query = next.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const min = minPrice.trim()
    const max = maxPrice.trim()
    const minValue = min ? Number(min) : undefined
    const maxValue = max ? Number(max) : undefined

    if (
      (minValue !== undefined &&
        (!Number.isFinite(minValue) || minValue < 0)) ||
      (maxValue !== undefined &&
        (!Number.isFinite(maxValue) || maxValue < 0)) ||
      (minValue !== undefined &&
        maxValue !== undefined &&
        minValue > maxValue)
    ) {
      setFilterError("Enter a valid price range with the minimum at or below the maximum.")
      return
    }

    setFilterError("")
    updateQuery({
      min_price: min || null,
      max_price: max || null,
      collection_id: collectionId || null,
    })
    setIsOpen(false)
  }

  const toggleQueryFilter = (key: "in_stock" | "discount", checked: boolean) => {
    updateQuery({ [key]: checked ? "true" : null })
  }

  const clearAll = () => {
    updateQuery(Object.fromEntries(filterKeys.map((key) => [key, null])))
    setMinPrice("")
    setMaxPrice("")
    setCollectionId("")
    setFilterError("")
    setIsOpen(false)
  }

  const hasFilters = filterKeys.some((key) => searchParams.has(key))

  const fields = (
    <form onSubmit={applyFilters} className="space-y-4">
      <label className="block text-sm font-medium text-[var(--text-primary)]">
        Collection
        <select
          value={collectionId}
          onChange={(event) => setCollectionId(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
        >
          <option value="">All collections</option>
          {collections.map((collection) => (
            <option key={collection.id} value={collection.id}>
              {collection.title}
            </option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-[var(--text-primary)]">
          Price range (ZMW)
        </legend>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-[var(--text-secondary)]">
            Minimum
            <input
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
            />
          </label>
          <label className="text-xs text-[var(--text-secondary)]">
            Maximum
            <input
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
            />
          </label>
        </div>
      </fieldset>

      <div className="space-y-3">
        <label className="flex min-h-11 items-center gap-3 text-sm text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={searchParams.get("in_stock") === "true"}
            onChange={(event) =>
              toggleQueryFilter("in_stock", event.target.checked)
            }
            className="h-4 w-4 accent-[var(--brand-accent,#fbbf24)]"
          />
          In stock
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={searchParams.get("discount") === "true"}
            onChange={(event) =>
              toggleQueryFilter("discount", event.target.checked)
            }
            className="h-4 w-4 accent-[var(--brand-accent,#fbbf24)]"
          />
          On sale
        </label>
      </div>

      <button
        type="submit"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--brand-accent,#fbbf24)] px-4 text-sm font-semibold text-[var(--brand-accent-fg,#111827)] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)] focus-visible:ring-offset-2"
      >
        Apply filters
      </button>
      {filterError && (
        <p className="text-sm text-[var(--text-primary)]" role="alert">
          {filterError}
        </p>
      )}
    </form>
  )

  const activeFilters: { key: string; label: string }[] = []
  const minimum = searchParams.get("min_price")
  const maximum = searchParams.get("max_price")
  const activeCollection = collections.find(
    (collection) => collection.id === searchParams.get("collection_id")
  )

  if (minimum) activeFilters.push({ key: "min_price", label: `From ZMW ${minimum}` })
  if (maximum) activeFilters.push({ key: "max_price", label: `Up to ZMW ${maximum}` })
  if (activeCollection) {
    activeFilters.push({
      key: "collection_id",
      label: activeCollection.title,
    })
  }
  if (searchParams.get("in_stock") === "true") {
    activeFilters.push({ key: "in_stock", label: "In stock" })
  }
  if (searchParams.get("discount") === "true") {
    activeFilters.push({ key: "discount", label: "On sale" })
  }

  const filterPanel = (children: ReactNode) => (
    <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 shadow-sm">
      {children}
    </div>
  )

  return (
    <section aria-label="Product filters" className="mb-5">
      <div className="hidden lg:block">
        {filterPanel(
          <>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Refine results
            </h2>
            {fields}
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={isOpen}
          aria-controls="category-filter-sheet"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-4 text-sm font-semibold text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters
          {hasFilters && (
            <span className="rounded-full bg-[var(--brand-accent,#fbbf24)] px-1.5 text-xs text-[var(--brand-accent-fg,#111827)]">
              {activeFilters.length}
            </span>
          )}
        </button>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="min-h-11 px-2 text-sm font-semibold text-[var(--text-secondary)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
          >
            Clear all
          </button>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close filters"
            onClick={() => setIsOpen(false)}
          />
          <section
            ref={sheetRef}
            id="category-filter-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t border-[var(--surface-border)] bg-[var(--surface-card)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Filters
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {fields}
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="mt-3 min-h-11 w-full rounded-lg border border-[var(--surface-border)] text-sm font-semibold text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
              >
                Clear all filters
              </button>
            )}
          </section>
        </div>
      )}

      {activeFilters.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => updateQuery({ [filter.key]: null })}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-accent,#fbbf24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
              aria-label={`Remove ${filter.label} filter`}
            >
              {filter.label}
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="min-h-9 px-2 text-xs font-semibold text-[var(--text-secondary)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
          >
            Clear all
          </button>
        </div>
      )}
    </section>
  )
}
