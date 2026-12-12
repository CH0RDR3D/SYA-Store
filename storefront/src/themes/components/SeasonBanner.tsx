"use client"

import { useEffect, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSeason } from "../season-context"
import type { AnnouncementSlot } from "../types"

function remaining(target: string): string | null {
  if (!/(Z|[+-]\d{2}:\d{2})$/i.test(target)) {
    return null
  }

  const ms = new Date(target).getTime() - Date.now()
  if (!Number.isFinite(ms) || ms <= 0) {
    return null
  }

  const days = Math.floor(ms / 86_400_000)
  const hours = Math.floor(ms / 3_600_000) % 24
  const minutes = Math.floor(ms / 60_000) % 60
  return days > 0 ? `${days}d ${hours}h ${minutes}m` : `${hours}h ${minutes}m`
}

function useCountdown(slot?: AnnouncementSlot | null) {
  const countdown = slot?.countdown
  const target = countdown?.target
  const [timeLeft, setTimeLeft] = useState<string | null>(null)

  useEffect(() => {
    if (!countdown?.enabled || !target) {
      setTimeLeft(null)
      return
    }

    const update = () => setTimeLeft(remaining(target))
    update()
    const timer = window.setInterval(update, 60_000)
    return () => window.clearInterval(timer)
  }, [countdown?.enabled, target])

  return countdown?.enabled && timeLeft
    ? `${countdown.label} ${timeLeft}`
    : null
}

function Announcement({ slot }: { slot?: AnnouncementSlot | null }) {
  const timeLeft = useCountdown(slot)
  if (!slot?.enabled || !slot.text) {
    return null
  }

  const message = slot.href ? (
    <LocalizedClientLink href={slot.href} className="hover:underline focus-visible:underline">
      {slot.text}
    </LocalizedClientLink>
  ) : (
    <span>{slot.text}</span>
  )

  return (
    <div className="season-banner">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-xs font-semibold sm:text-sm">
        {message}
        {timeLeft && <span className="season-countdown">{timeLeft}</span>}
      </div>
    </div>
  )
}

export default function SeasonBanner() {
  const theme = useSeason()
  const phase = theme.phase
  const announcement = phase?.announcement
  const promotion = phase?.promotion
  const cutoff = phase?.deliveryCutoff
  const showCutoff = cutoff?.enabled && cutoff.text
  const hasContent =
    (announcement?.enabled && announcement.text) ||
    (promotion?.enabled && promotion.text) ||
    showCutoff

  if (!theme.active || !hasContent) {
    return null
  }

  return (
    <div role="region" aria-label="Seasonal information">
      <Announcement slot={announcement} />
      {promotion?.enabled && promotion.text && (
        <div className="season-promotion">
          <div className="mx-auto max-w-7xl px-4 py-2 text-center text-xs font-semibold sm:text-sm">
            {promotion.href ? (
              <LocalizedClientLink href={promotion.href} className="hover:underline">
                {promotion.text}
              </LocalizedClientLink>
            ) : (
              promotion.text
            )}
          </div>
        </div>
      )}
      {showCutoff && (
        <div className="season-cutoff mx-auto max-w-7xl px-4 py-2 text-center text-xs font-semibold sm:text-sm">
          {cutoff.text}
        </div>
      )}
    </div>
  )
}
