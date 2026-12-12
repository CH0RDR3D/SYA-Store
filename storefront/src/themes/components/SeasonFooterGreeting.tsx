"use client"

import { useSeason } from "../season-context"

export default function SeasonFooterGreeting() {
  const theme = useSeason()
  const greeting = theme.phase?.footerGreeting

  if (!theme.active || !greeting) {
    return null
  }

  return (
    <p className="season-footer-greeting py-5 text-center text-sm font-semibold">
      {greeting}
    </p>
  )
}
