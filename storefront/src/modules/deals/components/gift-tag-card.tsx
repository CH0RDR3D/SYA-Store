import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import QuickAddButton from "@modules/products/components/product-actions/quick-add-button"
import { convertToLocale } from "@lib/util/money"
import type { DealItem } from "../lib/deals"

/** The "gift tag" deal card: image well, % corner badge, tag-shaped "Save K__" label, price block. */
export default function GiftTagCard({
  item,
  currencyCode,
  ribbonLabel,
}: {
  item: DealItem
  currencyCode: string
  ribbonLabel?: string
}) {
  const money = (amount: number) => convertToLocale({ amount, currency_code: currencyCode })

  return (
    <article className="season-tag-card group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--nav-border,var(--surface-border,#dbe2ea))] bg-[var(--bg-card,var(--surface-card,#fff))] transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <LocalizedClientLink
        href={`/products/${item.handle}`}
        className="flex flex-1 flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent,#fd9706)]"
      >
        <div className="relative m-2 aspect-square overflow-hidden rounded-xl bg-white">
          {item.thumbnail ? (
            <Image
              src={item.thumbnail}
              alt={item.title}
              fill
              sizes="(min-width:1024px) 22vw, (min-width:768px) 30vw, 46vw"
              className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-[var(--text-secondary,#6b7280)]" aria-hidden="true">Image unavailable</div>
          )}
          {ribbonLabel && (
            <span className="absolute right-0 top-3 rounded-l-md bg-[var(--accent,#fd9706)] px-3 py-1 text-[11px] font-bold text-[var(--theme-hero-text,#111827)] shadow-sm ring-1 ring-[var(--theme-gold,transparent)]">
              {ribbonLabel}
            </span>
          )}
          {item.onSale && (
            <span className="absolute left-2 top-2 rounded-full bg-[var(--badge-bg,#b42318)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--badge-foreground,#fff)]">
              -{item.pct}%
            </span>
          )}
        </div>

        {item.onSale && (
          <span
            className="mb-1 ml-3 self-start bg-[var(--badge-bg,#b42318)] py-1 pl-4 pr-3 text-[11px] font-bold text-[var(--badge-foreground,#fff)]"
            style={{ clipPath: "polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%)" }}
          >
            Save {money(item.savings)}
          </span>
        )}

        <div className="flex flex-1 flex-col px-3 pb-3 pt-1">
          <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--text-primary,var(--app-fg,#111827))] sm:text-sm">
            {item.title}
          </h3>
          <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
            {item.fromPrice && <span className="text-[11px] text-[var(--text-muted,var(--text-secondary,#6b7280))]">From</span>}
            <span className="text-base font-extrabold text-[var(--price-accent,#fd9706)]">{money(item.price)}</span>
            {item.onSale && (
              <span className="text-xs text-[var(--text-muted,var(--text-secondary,#6b7280))] line-through">{money(item.original)}</span>
            )}
          </div>
        </div>
      </LocalizedClientLink>
      <div className="px-3 pb-3">
        <QuickAddButton product={item.quickAddProduct} />
      </div>
    </article>
  )
}
