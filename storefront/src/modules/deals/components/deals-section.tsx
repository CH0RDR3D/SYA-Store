import type { DealItem } from "../lib/deals"
import GiftTagCard from "./gift-tag-card"

export const GRID = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4"

export default function DealsSection({
  id,
  title,
  subtitle,
  items,
  currencyCode,
  ribbonLabel,
}: {
  id: string
  title: string
  subtitle?: string
  items: DealItem[]
  currencyCode: string
  ribbonLabel?: string
}) {
  if (!items.length) return null
  return (
    <section aria-labelledby={id}>
      <div className="mb-4">
        <h2 id={id} className="text-xl font-extrabold text-[var(--text-primary,var(--app-fg,#111827))] md:text-2xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-[var(--text-secondary,#4b5563)] md:text-sm">{subtitle}</p>}
      </div>
      <div className={GRID}>
        {items.map((item) => (
          <GiftTagCard key={item.id} item={item} currencyCode={currencyCode} ribbonLabel={ribbonLabel} />
        ))}
      </div>
    </section>
  )
}
