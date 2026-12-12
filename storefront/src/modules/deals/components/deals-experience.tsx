"use client"

import { useMemo, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSeason } from "themes/season-context"
import { BUDGET_TIERS, type DealCategory, type DealItem, type DealSections } from "../lib/deals"
import DealsSection, { GRID } from "./deals-section"
import GiftFinder from "./gift-finder"
import GiftTagCard from "./gift-tag-card"
import RecentlyViewed from "./recently-viewed"

const PAGE = 12

type Props = { items: DealItem[]; sections: DealSections; categories: DealCategory[]; currencyCode: string }

export default function DealsExperience({ items, sections, categories, currencyCode }: Props) {
  const season = useSeason()
  const deals = season.active ? season.phase?.deals : undefined
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items])
  const pick = (ids: string[]) => ids.map((id) => byId.get(id)).filter((x): x is DealItem => !!x)

  const [tierId, setTierId] = useState<string | null>(null)
  const [catId, setCatId] = useState<string | null>(null)
  const [shown, setShown] = useState(PAGE)

  const results = useMemo(() => {
    if (!tierId && !catId) return null
    const tier = BUDGET_TIERS.find((t) => t.id === tierId)
    return items
      .filter((i) => (!tier || tier.test(i.price)) && (!catId || i.topCategoryIds.includes(catId)))
      .sort((a, b) => Number(b.onSale) - Number(a.onSale) || b.pct - a.pct || a.price - b.price)
  }, [items, tierId, catId])

  const clear = () => {
    setTierId(null)
    setCatId(null)
    setShown(PAGE)
  }
  const savings = pick(sections.savings)

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pb-16">
      <GiftFinder
        categories={categories}
        tierId={tierId}
        catId={catId}
        onTier={(id) => { setTierId(id); setShown(PAGE) }}
        onCat={(id) => { setCatId(id); setShown(PAGE) }}
      />

      {results ? (
        <section aria-labelledby="results-title">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 id="results-title" className="text-xl font-extrabold text-[var(--text-primary,var(--app-fg,#111827))] md:text-2xl">Gift ideas</h2>
              <p role="status" aria-live="polite" className="mt-0.5 text-xs text-[var(--text-secondary,#4b5563)] md:text-sm">
                {results.length} {results.length === 1 ? "product" : "products"} found
              </p>
            </div>
            <button type="button" onClick={clear} className="min-h-[44px] rounded-full border border-[var(--nav-border,var(--surface-border,#dbe2ea))] px-4 text-sm font-semibold text-[var(--text-primary,var(--app-fg,#111827))] hover:border-[var(--accent,#fd9706)]">
              Clear filters
            </button>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nav-border,var(--surface-border,#dbe2ea))] p-10 text-center" style={{ background: "var(--bg-card,var(--surface-card,#fff))" }}>
              <p className="mt-2 text-sm text-[var(--text-secondary,#4b5563)]">Nothing matches that combination. Try another budget or category.</p>
            </div>
          ) : (
            <>
              <div className={GRID}>
                {results.slice(0, shown).map((item) => (
                  <GiftTagCard key={item.id} item={item} currencyCode={currencyCode} />
                ))}
              </div>
              {results.length > shown && (
                <div className="mt-6 text-center">
                  <button type="button" onClick={() => setShown((n) => n + PAGE)} className="min-h-[44px] rounded-full border border-[var(--nav-border,var(--surface-border,#dbe2ea))] px-6 text-sm font-semibold text-[var(--text-primary,var(--app-fg,#111827))] hover:border-[var(--accent,#fd9706)]">
                    Show more
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      ) : (
        <>
          {savings.length > 0 ? (
            <DealsSection id="savings-title" title="Discounted picks" subtitle="Products with current sale pricing in today's selection" items={savings} currencyCode={currencyCode} />
          ) : (
            <section aria-labelledby="savings-title" className="rounded-2xl border border-[var(--nav-border,var(--surface-border,#dbe2ea))] px-6 py-10 text-center" style={{ background: "var(--bg-card,var(--surface-card,#fff))" }}>
              <h2 id="savings-title" className="mt-2 text-lg font-extrabold text-[var(--text-primary,var(--app-fg,#111827))]">No discounted items in today's selection</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary,#4b5563)]">
                Browse the daily picks and gift ideas below.
              </p>
            </section>
          )}
          <DealsSection id="budget-title" title="Gifts under K500" subtitle="Thoughtful presents that are easy on the wallet" items={pick(sections.budget)} currencyCode={currencyCode} />
          <DealsSection id="picks-title" title={deals?.picksTitle ?? "Picked for you"} subtitle={deals?.picksSubtitle ?? "A fresh selection from the store"} items={pick(sections.picks)} currencyCode={currencyCode} ribbonLabel={season.badgeLabels.dailyPick} />
        </>
      )}

      <RecentlyViewed items={items} currencyCode={currencyCode} />

      <div className="text-center">
        <LocalizedClientLink
          href="/store"
          className="inline-block rounded-full border border-[var(--nav-border,var(--surface-border,#dbe2ea))] px-8 py-3 text-sm font-semibold text-[var(--text-primary,var(--app-fg,#111827))] transition hover:border-[var(--accent,#fd9706)]"
        >
          Browse all products →
        </LocalizedClientLink>
      </div>
    </div>
  )
}
