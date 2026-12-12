"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSeason } from "../season-context"

export default function GiftGuides() {
  const theme = useSeason()
  const phase = theme.phase
  const guides = phase?.giftGuides

  if (!theme.active || !phase || !guides?.length) {
    return null
  }

  return (
    <section
      className="season-gift-guides mx-auto mt-8 w-full max-w-7xl px-4 sm:px-6"
      aria-labelledby="season-guides-title"
    >
      <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 shadow-sm sm:p-7">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="season-guides-title"
            className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
          >
            {phase.giftGuidesTitle}
          </h2>
          {phase.giftGuidesSubtitle && (
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              {phase.giftGuidesSubtitle}
            </p>
          )}
        </div>
        <div className="mx-auto mt-6 grid max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {guides.map((guide, index) => (
            <LocalizedClientLink
              key={`${guide.href}-${guide.title}`}
              href={guide.href}
              className="season-guide-tile group flex min-h-32 flex-col justify-between rounded-xl border border-[var(--surface-border)] bg-[var(--app-bg)] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span className="text-xs font-semibold tracking-widest text-[var(--accent)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="block text-sm font-bold text-[var(--text-primary)]">
                  {guide.title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--text-secondary)]">
                  {guide.subtitle}
                </span>
              </span>
            </LocalizedClientLink>
          ))}
        </div>
      </div>
    </section>
  )
}
