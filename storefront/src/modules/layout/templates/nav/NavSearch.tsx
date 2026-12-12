"use client"

import { HttpTypes } from "@medusajs/types"
import { getProductsListWithSort } from "@lib/data/products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Search } from "lucide-react"
import { FormEvent, useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

type NavSearchProps = {
  categories: HttpTypes.StoreProductCategory[]
  autoFocus?: boolean
  onNavigate?: () => void
}

export default function NavSearch({
  categories,
  autoFocus = false,
  onNavigate,
}: NavSearchProps) {
  const router = useRouter()
  const params = useParams<{ countryCode?: string }>()
  const countryCode =
    params?.countryCode || process.env.NEXT_PUBLIC_DEFAULT_REGION || "zm"
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [suggestions, setSuggestions] = useState<HttpTypes.StoreProduct[]>([])
  const [isFocused, setIsFocused] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [suggestionsError, setSuggestionsError] = useState("")

  const categoryOptions = useMemo(
    () =>
      categories.flatMap((parent) => {
        if (parent.parent_category || !parent.handle) return []
        return [
          { handle: parent.handle, label: parent.name ?? parent.handle },
          ...(parent.category_children ?? [])
            .filter((child) => Boolean(child.handle))
            .map((child) => ({
              handle: child.handle!,
              label: `${parent.name ?? parent.handle} / ${child.name ?? child.handle}`,
            })),
        ]
      }),
    [categories]
  )

  useEffect(() => {
    const searchTerm = query.trim()
    let active = true

    if (searchTerm.length < 2) {
      setSuggestions([])
      setSuggestionsError("")
      setIsLoading(false)
      return () => {
        active = false
      }
    }

    const timeout = window.setTimeout(async () => {
      setIsLoading(true)
      setSuggestionsError("")

      try {
        const { response } = await getProductsListWithSort({
          countryCode,
          page: 1,
          queryParams: { limit: 6 },
          q: searchTerm,
          category: category || undefined,
          sortBy: "created_at",
        })

        if (active) setSuggestions(response.products.slice(0, 6))
      } catch (error) {
        console.error("Could not load search suggestions", error)
        if (active) {
          setSuggestions([])
          setSuggestionsError("Suggestions are unavailable. Press Enter to search.")
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [category, countryCode, query])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const searchTerm = query.trim()
    if (!searchTerm) return

    const searchParams = new URLSearchParams({ q: searchTerm })
    if (category) searchParams.set("category", category)

    onNavigate?.()
    router.push(`/${countryCode}/store?${searchParams.toString()}`)
  }

  const showSuggestions =
    isFocused && query.trim().length >= 2 && (isLoading || suggestionsError || suggestions.length > 0)

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex w-full flex-col gap-2 sm:flex-row"
      role="search"
    >
      <label className="sr-only" htmlFor="nav-search-category">
        Search in category
      </label>
      <select
        id="nav-search-category"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="min-h-11 w-full rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 text-xs text-[var(--text-secondary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)] sm:w-40"
      >
        <option value="">All categories</option>
        {categoryOptions.map((option) => (
          <option value={option.handle} key={option.handle}>
            {option.label}
          </option>
        ))}
      </select>

      <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 shadow-sm transition focus-within:border-[var(--brand-accent,#fbbf24)] focus-within:ring-2 focus-within:ring-[var(--brand-accent,#fbbf24)]/20">
        <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        <input
          type="search"
          role="combobox"
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={Boolean(showSuggestions)}
          aria-controls="nav-search-suggestions"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => window.setTimeout(() => setIsFocused(false), 120)}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Submit product search"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--brand-accent,#fbbf24)] transition hover:bg-[var(--brand-accent,#fbbf24)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {showSuggestions && (
        <div
          id="nav-search-suggestions"
          role="listbox"
          aria-label="Product suggestions"
          className="absolute left-0 right-0 top-full z-[90] mt-2 overflow-hidden rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] py-1 shadow-xl sm:left-40"
        >
          {isLoading ? (
            <p className="px-4 py-3 text-sm text-[var(--text-secondary)]" role="status">
              Searching products…
            </p>
          ) : suggestionsError ? (
            <p className="px-4 py-3 text-sm text-[var(--text-secondary)]" role="status">
              {suggestionsError}
            </p>
          ) : (
            suggestions.map((product) => (
              <LocalizedClientLink
                key={product.id}
                href={`/products/${product.handle}`}
                role="option"
                aria-selected="false"
                onClick={onNavigate}
                className="block border-b border-[var(--surface-border)] px-4 py-3 text-sm text-[var(--text-primary)] last:border-0 hover:bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent,#fbbf24)]"
              >
                {product.title}
              </LocalizedClientLink>
            ))
          )}
        </div>
      )}
    </form>
  )
}
