"use client"

import { BUDGET_TIERS, type DealCategory } from "../lib/deals"

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-[44px] shrink-0 snap-start rounded-full border px-4 text-sm font-semibold transition ${
        active
          ? "border-transparent bg-amber-400 text-black"
          : "border-[var(--nav-border)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-amber-400"
      }`}
    >
      {children}
    </button>
  )
}

const ROW = "no-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1"

/** Budget + category chips. State lives in the parent so the page can swap sections for results. */
export default function GiftFinder({
  categories,
  tierId,
  catId,
  onTier,
  onCat,
}: {
  categories: DealCategory[]
  tierId: string | null
  catId: string | null
  onTier: (id: string | null) => void
  onCat: (id: string | null) => void
}) {
  return (
    <section
      id="gift-finder"
      aria-labelledby="gift-finder-title"
      className="season-guides scroll-mt-24 rounded-2xl border border-[var(--nav-border)] p-4 md:p-6"
      style={{ background: "var(--bg-card)" }}
    >
      <h2 id="gift-finder-title" className="text-xl font-extrabold text-[var(--text-primary)] md:text-2xl">
        Find the perfect gift
      </h2>
      <p className="mt-0.5 text-xs text-[var(--text-secondary)] md:text-sm">Pick a budget, a category, or both.</p>

      <div className="mt-4 space-y-3">
        <div role="group" aria-label="Budget">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Budget</p>
          <div className={ROW}>
            <Chip active={tierId === null} onClick={() => onTier(null)}>Any budget</Chip>
            {BUDGET_TIERS.map((t) => (
              <Chip key={t.id} active={tierId === t.id} onClick={() => onTier(tierId === t.id ? null : t.id)}>
                {t.label}
              </Chip>
            ))}
          </div>
        </div>

        {categories.length > 0 && (
          <div role="group" aria-label="Category">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Category</p>
            <div className={ROW}>
              <Chip active={catId === null} onClick={() => onCat(null)}>All categories</Chip>
              {categories.map((c) => (
                <Chip key={c.id} active={catId === c.id} onClick={() => onCat(catId === c.id ? null : c.id)}>
                  {c.name}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
