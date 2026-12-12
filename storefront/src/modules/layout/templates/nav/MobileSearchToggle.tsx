"use client"

import { HttpTypes } from "@medusajs/types"
import { Search, X } from "lucide-react"
import { useEffect, useState } from "react"
import NavSearch from "./NavSearch"

export default function MobileSearchToggle({
  categories,
}: {
  categories: HttpTypes.StoreProductCategory[]
}) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen])

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent,#fbbf24)] ${
          isOpen ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
        }`}
        aria-label={isOpen ? "Close product search" : "Open product search"}
        aria-expanded={isOpen}
        aria-controls="mobile-search-panel"
      >
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Search className="h-5 w-5" aria-hidden="true" />
        )}
        Search
      </button>

      {isOpen && (
        <div
          id="mobile-search-panel"
          className="fixed inset-x-0 top-16 z-[80] border-b border-[var(--surface-border)] bg-[var(--surface-card)] p-3 shadow-lg"
        >
          <NavSearch
            categories={categories}
            autoFocus
            onNavigate={() => setIsOpen(false)}
          />
        </div>
      )}
    </>
  )
}
