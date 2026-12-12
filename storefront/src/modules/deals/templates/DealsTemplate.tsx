"use client"

import React, { useState, useEffect } from "react"
import { HttpTypes } from "@medusajs/types"
import { ProductCard } from "@modules/home/components/custom-home/Product-Grid"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

interface DealsTemplateProps {
  dealsProducts: HttpTypes.StoreProduct[]
  allProducts: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
}


export default function DealsTemplate({
  dealsProducts,
  allProducts,
  region,
}: DealsTemplateProps) {
  const [trendingProducts, setTrendingProducts] = useState<HttpTypes.StoreProduct[]>([])

  useEffect(() => {
    try {
      const storedClicks = localStorage.getItem("shadystore-product-clicks")
      const clicks: Record<string, number> = storedClicks
        ? JSON.parse(storedClicks)
        : {}

      const sorted = [...allProducts]
        .filter((p) => typeof clicks[p.id] === "number" && clicks[p.id] > 0)
        .sort((a, b) => (clicks[b.id!] || 0) - (clicks[a.id!] || 0))

      setTrendingProducts(sorted.slice(0, 8))
    } catch (e) {
      console.error("Failed to load viewed product history", e)
      setTrendingProducts([])
    }
  }, [allProducts])

  return (
    <div className="min-h-screen py-10" style={{ background: "var(--bg-base)" }}>
      <div className="content-container space-y-12">

        {/* Header */}
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Active sale prices
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[var(--text-primary)] mb-3">
            Current Offers
          </h1>
          <p className="text-sm md:text-base text-[var(--text-secondary)]">
            Browse products with active sale pricing configured in the store.
          </p>
        </div>

        {/* Active sale pricing */}
        <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 p-6 space-y-6" style={{ background: "var(--bg-card)" }}>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-[var(--text-primary)]">Products on Sale</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Sale prices currently configured in the store</p>
          </div>
          <div className="h-px bg-black/10 dark:bg-white/10" />

          {dealsProducts.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] text-center py-10">There are no active sale prices right now.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {dealsProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  region={region}
                  accentColor="emerald"
                />
              ))}
            </div>
          )}
        </div>

        {/* Products visited in this browser */}
        {trendingProducts.length > 0 && (
          <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 p-6 space-y-6" style={{ background: "var(--bg-card)" }}>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-[var(--text-primary)]">Products You&apos;ve Viewed</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">Based on products opened in this browser</p>
            </div>
            <div className="h-px bg-black/10 dark:bg-white/10" />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trendingProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  region={region}
                  accentColor="violet"
                />
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <LocalizedClientLink
            href="/store"
            className="inline-block px-8 py-3 rounded-full border text-sm font-semibold transition hover:border-amber-400 text-[var(--text-primary)]"
            style={{ borderColor: "var(--nav-border)" }}
          >
            Browse All Products →
          </LocalizedClientLink>
        </div>

      </div>
    </div>
  )
}
