"use client"

import { useSeason } from "../season-context"

export default function SeasonDivider() {
  const theme = useSeason()
  const label = theme.phase?.sectionDivider

  if (!theme.active || !theme.features.ribbonDivider || !label) {
    return null
  }

  return (
    <div className="season-ribbon-divider mx-auto my-8 flex max-w-7xl items-center gap-4 px-4 sm:px-6" aria-hidden="true">
      <span />
      <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em]">
        {label}
      </span>
      <span />
    </div>
  )
}
