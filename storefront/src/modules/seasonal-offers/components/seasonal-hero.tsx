"use client"

import { useEffect, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSeason } from "themes/season-context"

type Props = {
  copy: { eyebrow: string; title: string; subtitle: string }
  timeline: { phaseId: string; label: string }[]
  currentPhaseId: string
}

const pad = (n: number) => String(n).padStart(2, "0")

/** Next upcoming milestone, ticking each second. After the last one: ready, next=null => hidden. */
function useNextMilestone(milestones?: { label: string; at: string }[]) {
  const [state, setState] = useState<{ ready: boolean; next: { label: string; left: number } | null }>({ ready: false, next: null })
  useEffect(() => {
    if (!milestones?.length) return setState({ ready: true, next: null })
    const times = milestones.map((m) => ({ label: m.label, t: new Date(m.at).getTime() })).sort((a, b) => a.t - b.t)
    let id: ReturnType<typeof setInterval> | undefined
    const tick = () => {
      const now = Date.now()
      const n = times.find((x) => x.t > now)
      setState({ ready: true, next: n ? { label: n.label, left: n.t - now } : null })
      if (!n && id) clearInterval(id)
    }
    tick()
    id = setInterval(tick, 1000)
    return () => id && clearInterval(id)
  }, [milestones])
  return state
}

export default function SeasonalHero({ copy, timeline, currentPhaseId }: Props) {
  const season = useSeason()
  const { ready, next } = useNextMilestone(season?.milestones)
  const hasCountdown = !!season?.milestones?.length
  const currentIdx = timeline.findIndex((t) => t.phaseId === currentPhaseId)

  const total = next ? Math.floor(next.left / 1000) : 0
  const units = [
    [Math.floor(total / 86400), "Days"],
    [Math.floor(total / 3600) % 24, "Hrs"],
    [Math.floor(total / 60) % 60, "Mins"],
    [total % 60, "Secs"],
  ] as const

  return (
    <section
      aria-labelledby="seasonal-title"
      className={`relative overflow-hidden rounded-3xl border border-[var(--nav-border)] bg-[var(--bg-card)] text-[var(--hero-fg,var(--text-primary))] ${season ? "season-deals-hero" : ""}`}
    >
      {season && <div className="season-snow" aria-hidden="true" />}
      <div className="relative z-10 max-w-3xl px-6 py-10 md:px-12 md:py-14">
        <p className="deals-eyebrow inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-300">
          {copy.eyebrow}
        </p>
        <h1 id="seasonal-title" className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">{copy.title}</h1>
        <p className="mt-3 max-w-xl text-sm text-[var(--hero-fg-muted,var(--text-secondary))] md:text-base">{copy.subtitle}</p>

        {timeline.length > 1 && (
          <ol aria-label="Season timeline" className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
            {timeline.map((t, i) => {
              const state = i < currentIdx ? "past" : i === currentIdx ? "now" : "next"
              return (
                <li
                  key={t.phaseId}
                  aria-current={state === "now" ? "step" : undefined}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    state === "now"
                      ? "border-transparent bg-amber-400 text-black"
                      : state === "past"
                      ? "border-[var(--hero-border,var(--nav-border))] opacity-60"
                      : "border-[var(--hero-border,var(--nav-border))]"
                  }`}
                >
                  {state === "past" ? "✓ " : state === "now" ? "● " : ""}{t.label}
                </li>
              )
            })}
          </ol>
        )}

        {hasCountdown && (!ready || next) && (
          <div className="mt-6 min-h-[5.75rem]" role="timer" aria-label={next ? `Time until ${next.label}` : undefined}>
            {next && (
              <>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--hero-fg-muted,var(--text-secondary))]">{next.label} in</p>
                <div className="mt-2 flex gap-2 sm:gap-3">
                  {units.map(([n, label]) => (
                    <div key={label} className="season-countdown-box flex w-[4.25rem] flex-col items-center rounded-xl py-2 sm:w-20">
                      <span className="text-2xl font-extrabold tabular-nums sm:text-3xl">{pad(n)}</span>
                      <span className="text-[10px] uppercase tracking-wider opacity-80">{label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#top-picks" className="min-h-[44px] rounded-lg bg-amber-400 px-6 py-3 text-xs font-bold uppercase tracking-wider text-black shadow-xl transition hover:bg-amber-300 sm:text-sm">
            See top picks
          </a>
          <LocalizedClientLink
            href="/deals"
            className="min-h-[44px] rounded-lg border border-[var(--hero-border,var(--nav-border))] px-5 py-3 text-xs font-semibold backdrop-blur-sm transition hover:bg-black/5 dark:hover:bg-white/10 sm:text-sm"
          >
            Deals &amp; gift finder
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}
