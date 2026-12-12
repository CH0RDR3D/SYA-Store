"use client"

import { useEffect, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSeason } from "themes/season-context"
import type { Milestone } from "themes/types"

const DEFAULT_COPY = {
  eyebrow: "Deals",
  title: "Today's Picks",
  subtitle: "Explore a daily-curated selection of products and gift ideas from SYA Store.",
  picksTitle: "Picked for you",
  picksSubtitle: "A fresh selection from the store",
}

/** Next upcoming milestone, ticking each second. After the last milestone: ready=true, next=null => hidden. */
function useNextMilestone(milestones?: Milestone[]) {
  const [state, setState] = useState<{ ready: boolean; next: { label: string; left: number } | null }>({
    ready: false,
    next: null,
  })
  useEffect(() => {
    if (!milestones?.length) {
      setState({ ready: true, next: null })
      return
    }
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

const pad = (n: number) => String(n).padStart(2, "0")

function Baubles() {
  const cap = (x: number, y: number) => <rect x={x - 4} y={y - 5} width="8" height="6" rx="1.5" fill="var(--theme-gold)" />
  return (
    <svg aria-hidden="true" viewBox="0 0 240 170" className="pointer-events-none absolute right-4 top-0 hidden h-44 w-60 lg:block">
      <defs>
        <radialGradient id="db-red" cx="35%" cy="30%"><stop offset="0" stopColor="var(--theme-hero-text)" /><stop offset="1" stopColor="var(--theme-red)" /></radialGradient>
        <radialGradient id="db-gold" cx="35%" cy="30%"><stop offset="0" stopColor="var(--theme-hero-text)" /><stop offset="1" stopColor="var(--theme-gold)" /></radialGradient>
        <radialGradient id="db-green" cx="35%" cy="30%"><stop offset="0" stopColor="var(--theme-hero-text)" /><stop offset="1" stopColor="var(--theme-green)" /></radialGradient>
      </defs>
      <g className="season-bauble"><line x1="50" y1="0" x2="50" y2="52" stroke="var(--theme-gold)" strokeOpacity=".6" />{cap(50, 56)}<circle cx="50" cy="82" r="24" fill="url(#db-red)" /><ellipse cx="42" cy="73" rx="6" ry="4" fill="var(--theme-hero-text)" opacity=".35" /></g>
      <g className="season-bauble" style={{ animationDelay: "-1.5s" }}><line x1="125" y1="0" x2="125" y2="86" stroke="var(--theme-gold)" strokeOpacity=".6" />{cap(125, 90)}<circle cx="125" cy="112" r="20" fill="url(#db-gold)" /><ellipse cx="118" cy="105" rx="5" ry="3.5" fill="var(--theme-hero-text)" opacity=".45" /></g>
      <g className="season-bauble" style={{ animationDelay: "-3s" }}><line x1="195" y1="0" x2="195" y2="40" stroke="var(--theme-gold)" strokeOpacity=".6" />{cap(195, 44)}<circle cx="195" cy="72" r="28" fill="url(#db-green)" /><ellipse cx="186" cy="62" rx="7" ry="4.5" fill="var(--theme-hero-text)" opacity=".3" /></g>
    </svg>
  )
}

export default function DealsHero() {
  const season = useSeason()
  const copy = season.active ? season.phase?.deals ?? DEFAULT_COPY : DEFAULT_COPY
  const hasCountdown =
    season.active && season.features.dealsCountdown && season.milestones.length > 0
  const milestones = hasCountdown ? season.milestones : undefined
  const { ready, next } = useNextMilestone(milestones)

  const total = next ? Math.floor(next.left / 1000) : 0
  const units = [
    [Math.floor(total / 86400), "Days"],
    [Math.floor(total / 3600) % 24, "Hrs"],
    [Math.floor(total / 60) % 60, "Mins"],
    [total % 60, "Secs"],
  ] as const

  return (
    <section
      aria-labelledby="deals-title"
      className={`relative overflow-hidden rounded-3xl border border-[var(--nav-border,var(--surface-border,#dbe2ea))] bg-[var(--bg-card,var(--surface-card,#fff))] text-[var(--hero-fg,var(--text-primary,var(--app-fg,#111827)))] ${season.active ? "season-deals-hero" : ""}`}
    >
      {season.active && season.features.dealsSnow && <div className="season-snow" aria-hidden="true" />}
      {season.active && season.features.dealsBaubles && <Baubles />}

      <div className="relative z-10 max-w-3xl px-6 py-10 md:px-12 md:py-14">
        <p className="deals-eyebrow inline-block rounded-full bg-[var(--badge-bg,rgba(180,35,24,.12))] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[var(--text-primary,var(--app-fg,#111827))]">
          {copy.eyebrow}
        </p>
        <h1 id="deals-title" className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-[var(--hero-fg-muted,var(--text-secondary,#4b5563))] md:text-base">{copy.subtitle}</p>

        {hasCountdown && (!ready || next) && (
          <div className="mt-6 min-h-[5.75rem]" role="timer" aria-label={next ? `Time until ${next.label}` : undefined}>
            {next && (
              <>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--hero-fg-muted,var(--text-secondary,#4b5563))]">
                  {next.label} in
                </p>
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
          <a href="#gift-finder" className="min-h-[44px] rounded-lg bg-[var(--accent,#fd9706)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[var(--theme-hero-text,#111827)] shadow-xl transition hover:brightness-110 sm:text-sm">
            Find a gift
          </a>
          <LocalizedClientLink
            href="/store"
            className="min-h-[44px] rounded-lg border border-[var(--hero-border,var(--nav-border))] px-5 py-3 text-xs font-semibold backdrop-blur-sm transition hover:bg-black/5 dark:hover:bg-white/10 sm:text-sm"
          >
            Browse all
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}
