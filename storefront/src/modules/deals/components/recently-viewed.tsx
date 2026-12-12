"use client"

import { useEffect, useState } from "react"
import type { DealItem } from "../lib/deals"
import GiftTagCard from "./gift-tag-card"

const KEY = "shadystore-product-clicks" // same key the old page and product pages already use

/** Slim "pick up where you left off" row. Renders nothing until there is history. */
export default function RecentlyViewed({ items, currencyCode }: { items: DealItem[]; currencyCode: string }) {
  const [viewed, setViewed] = useState<DealItem[]>([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      const clicks: Record<string, number> = raw ? JSON.parse(raw) : {}
      setViewed(
        items
          .filter((i) => (clicks[i.id] ?? 0) > 0)
          .sort((a, b) => (clicks[b.id] ?? 0) - (clicks[a.id] ?? 0))
          .slice(0, 8)
      )
    } catch (error) {
      console.warn("[deals] Unable to read recently viewed products.", error)
      setViewed([])
    }
  }, [items])

  if (!viewed.length) return null
  return (
    <section aria-labelledby="recent-title">
      <h2 id="recent-title" className="text-xl font-extrabold text-[var(--text-primary,var(--app-fg,#111827))] md:text-2xl">
        Pick up where you left off
      </h2>
      <p className="mt-0.5 text-xs text-[var(--text-secondary,#4b5563)] md:text-sm">Based on products you've opened on this device</p>
      <div className="no-scrollbar -mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        {viewed.map((item) => (
          <div key={item.id} className="w-40 shrink-0 snap-start sm:w-48">
            <GiftTagCard item={item} currencyCode={currencyCode} />
          </div>
        ))}
      </div>
    </section>
  )
}
