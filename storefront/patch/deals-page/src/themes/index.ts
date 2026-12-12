import type { ActiveSeason, Season } from "./types"
import { festive2026 } from "./seasons/festive-2026"

/** Register new seasons here (valentines, womens-day, ...). Order = priority if ranges overlap. */
export const SEASONS: Season[] = [festive2026]

const TZ = "Africa/Lusaka"

/** YYYY-MM-DD in Lusaka time (en-CA formats as ISO date). */
export function lusakaDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now)
}

/**
 * Resolve the active season. Server-side only (call from the root layout).
 *  override:    "none" | "off" => kill switch; a season id => force that season
 *  previewDate: "YYYY-MM-DD" => pretend today is that date (QA phases)
 */
export function resolveSeason(opts: {
  now?: Date
  override?: string | null
  previewDate?: string | null
} = {}): ActiveSeason | null {
  const { override, previewDate } = opts
  if (override === "none" || override === "off") return null

  const today = previewDate || lusakaDate(opts.now)
  const season = override
    ? SEASONS.find((s) => s.id === override)
    : SEASONS.find((s) => today >= s.from && today <= s.to)
  if (!season) return null

  const phase = season.phases.find((p) => today >= p.from && today <= p.to) ?? season.phases[0]
  const { from: _f, to: _t, ...phaseData } = phase
  return { id: season.id, label: season.label, decor: season.decor, copy: season.copy, milestones: season.milestones ?? [], phase: phaseData }
}
