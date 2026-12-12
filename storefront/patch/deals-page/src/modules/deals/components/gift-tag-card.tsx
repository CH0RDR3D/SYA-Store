import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import type { DealItem } from "../lib/deals"

/** The "gift tag" deal card: image well, % corner badge, tag-shaped "Save K__" label, price block. */
export default function GiftTagCard({ item, currencyCode }: { item: DealItem; currencyCode: string }) {
  const money = (amount: number) => convertToLocale({ amount, currency_code: currencyCode })

  return (
    <LocalizedClientLink
      href={`/products/${item.handle}`}
      className="season-tag-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--nav-border)] bg-[var(--bg-card)] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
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
          <div className="flex h-full w-full items-center justify-center text-3xl" aria-hidden="true">🎁</div>
        )}
        {item.onSale && (
          <span className="absolute left-2 top-2 rounded-full bg-[var(--badge-bg,#dc2626)] px-2 py-0.5 text-[11px] font-extrabold text-white">
            -{item.pct}%
          </span>
        )}
      </div>

      {item.onSale && (
        <span
          className="mb-1 ml-3 self-start bg-[var(--badge-bg,#dc2626)] py-1 pl-4 pr-3 text-[11px] font-bold text-white"
          style={{ clipPath: "polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%)" }}
        >
          Save {money(item.savings)}
        </span>
      )}

      <div className="flex flex-1 flex-col px-3 pb-3 pt-1">
        <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--text-primary)] sm:text-sm">
          {item.title}
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          {item.fromPrice && <span className="text-[11px] text-[var(--text-muted)]">From</span>}
          <span className="text-base font-extrabold text-[var(--text-primary)]">{money(item.price)}</span>
          {item.onSale && (
            <span className="text-xs text-[var(--text-muted)] line-through">{money(item.original)}</span>
          )}
        </div>
      </div>
    </LocalizedClientLink>
  )
}
