"use client"

import { useEffect, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import DealsSection from "@modules/deals/components/deals-section"
import { makeBoost } from "../lib/affinity"
import { CAP_TOP, MIN_ROOM_ITEMS, ROOM_SHOW, TOP_N } from "../lib/constants"
import { rank, selectDiverse } from "../lib/select"
import type { SeasonalData, SeasonalItem } from "../lib/types"

const KEY = "shadystore-product-clicks" // same key the product pages already write

export default function SeasonalExperience({ data }: { data: SeasonalData }) {
  const [topIds, setTopIds] = useState(data.topIds)

  // Small personal boost from THIS device's history, applied after mount (never sent anywhere).
  // Only re-ranks the 24 server-chosen candidates, so the page stays stable and relevant.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return
      const boost = makeBoost(JSON.parse(raw), data.affinity)
      if (!boost) return
      const cands = data.candidateIds.map((id) => data.items[id]).filter(Boolean)
      setTopIds(selectDiverse(rank(cands, boost), TOP_N, CAP_TOP).map((i) => i.id))
    } catch {
      /* ignore bad storage */
    }
  }, [data])

  const get = (ids: string[]) => ids.map((id) => data.items[id]).filter((x): x is SeasonalItem => !!x)
  const topSet = new Set(topIds)
  const rooms = data.rooms
    .map((r) => ({ ...r, items: get(r.ids.filter((id) => !topSet.has(id))).slice(0, ROOM_SHOW) }))
    .filter((r) => r.items.length >= MIN_ROOM_ITEMS)

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pb-16">
      <nav aria-label="Seasonal sections">
        <ul className="no-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
          {[{ id: "top-picks", label: "⭐ Top picks" }, ...rooms.map((r) => ({ id: `room-${r.id}`, label: `${r.emoji} ${r.title}` }))].map((l) => (
            <li key={l.id} className="shrink-0 snap-start">
              <a
                href={`#${l.id}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--nav-border)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] transition hover:border-amber-400"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div id="top-picks" className="scroll-mt-24">
        <DealsSection
          id="top-picks-title"
          title="Top seasonal picks"
          subtitle="Chosen for the season and refreshed daily"
          items={get(topIds)}
          currencyCode={data.currencyCode}
        />
      </div>

      {rooms.map((r) => (
        <div key={r.id} id={`room-${r.id}`} className="scroll-mt-24">
          <DealsSection id={`room-${r.id}-title`} title={`${r.emoji} ${r.title}`} subtitle={r.subtitle} items={r.items} currencyCode={data.currencyCode} />
        </div>
      ))}

      <div className="flex flex-wrap justify-center gap-3">
        <LocalizedClientLink href="/deals" className="inline-block rounded-full border border-[var(--nav-border)] px-8 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-amber-400">
          See all deals →
        </LocalizedClientLink>
        <LocalizedClientLink href="/store" className="inline-block rounded-full border border-[var(--nav-border)] px-8 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-amber-400">
          Browse all products →
        </LocalizedClientLink>
      </div>
    </div>
  )
}
