import { warmGatheringTheme } from "./seasons/festive-2026"
import type {
  ResolvedTheme,
  SeasonalThemeConfig,
  ThemeResolution,
} from "./types"

export const DEFAULT_THEME: ResolvedTheme = {
  id: "default",
  label: "SYA Store",
  active: false,
  timezone: "Africa/Lusaka",
  features: {
    productBadges: true,
    quickAdd: true,
    santaHat: false,
    stringLights: false,
    heroSparkles: false,
    ribbonDivider: false,
    cartCelebration: false,
    giftWrap: false,
    dealsSnow: false,
    dealsBaubles: false,
    dealsCountdown: false,
  },
  lowStockThreshold: 3,
  tokens: {
    accent: "#1f7a4d",
    accentHover: "#286c4e",
    appBg: "#f5f7fb",
    appBgDark: "#0b1220",
    appFg: "#111827",
    appFgDark: "#e5e7eb",
    surface: "#ffffff",
    surfaceDark: "#0f172a",
    surfaceCard: "#ffffff",
    surfaceCardDark: "#111a2b",
    surfaceBorder: "#dbe2ea",
    surfaceBorderDark: "#2b3953",
    navBg: "rgba(255, 255, 255, 0.92)",
    navBgDark: "rgba(11, 18, 32, 0.92)",
    navBorder: "rgba(0, 0, 0, 0.08)",
    navBorderDark: "rgba(255, 255, 255, 0.08)",
    badgeBg: "#b42318",
    heroOverlay: "linear-gradient(90deg, rgba(17, 24, 39, 0.78), transparent)",
    heroText: "#ffffff",
    heroTextMuted: "rgba(255, 255, 255, 0.82)",
    heroBorder: "rgba(255, 255, 255, 0.45)",
    green: "#1f7a4d",
    greenDeep: "#0b2a1e",
    gold: "#e8c36a",
    red: "#b42318",
  },
  badgeLabels: {
    new: "New",
    deal: "Deal",
    lowStock: "Low stock",
    dailyPick: "Daily Pick",
  },
  giftWrap: {
    enabled: false,
    status: "pending",
  },
  milestones: [],
}

export const SEASON_THEMES: readonly SeasonalThemeConfig[] = [warmGatheringTheme]

type ResolveThemeOptions = {
  now?: Date
  previewDate?: string | null
  killSwitch?: boolean
  themes?: readonly SeasonalThemeConfig[]
}

function isCalendarDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

type DateRange = { from: string; to: string }

function parseRange(from: string | null, to: string | null): DateRange | null {
  return isCalendarDate(from) && isCalendarDate(to) && from <= to
    ? { from, to }
    : null
}

function overlaps(left: DateRange, right: DateRange) {
  return left.from <= right.to && right.from <= left.to
}

function isValidTimezone(timezone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: timezone })
    return true
  } catch (error) {
    if (error instanceof RangeError) {
      return false
    }
    throw error
  }
}

function rangesOverlap(ranges: DateRange[]) {
  return ranges.some((range, index) =>
    ranges.slice(index + 1).some((other) =>
      overlaps(range, other)
    )
  )
}

function isValidTheme(theme: SeasonalThemeConfig) {
  const themeRange = parseRange(theme.from, theme.to)
  const phaseRanges = theme.phases.map((phase) =>
    parseRange(phase.from, phase.to)
  )
  const milestones = Array.isArray(theme.milestones) ? theme.milestones : []
  const validMilestones =
    theme.milestones === undefined ||
    (Array.isArray(theme.milestones) &&
      milestones.every(
        (milestone) =>
          typeof milestone?.id === "string" &&
          !!milestone.id.trim() &&
          typeof milestone.label === "string" &&
          !!milestone.label.trim() &&
          typeof milestone.at === "string" &&
          /(?:Z|[+-]\d{2}:\d{2})$/i.test(milestone.at) &&
          Number.isFinite(Date.parse(milestone.at))
      ))

  if (
    !/^[a-z0-9-]+$/.test(theme.id) ||
    !theme.label.trim() ||
    !isValidTimezone(theme.timezone) ||
    !themeRange ||
    theme.phases.length === 0 ||
    !Number.isInteger(theme.lowStockThreshold) ||
    theme.lowStockThreshold < 1 ||
    phaseRanges.some((range) => !range) ||
    !validMilestones
  ) {
    return false
  }

  const validPhaseRanges = phaseRanges.filter(
    (range): range is DateRange => range !== null
  )
  if (
    theme.phases.some((phase) => !phase.id.trim()) ||
    validPhaseRanges.some(
      (range) =>
        range.from < themeRange.from || range.to > themeRange.to
    )
  ) {
    return false
  }

  return !rangesOverlap(validPhaseRanges)
}

function dateInTimezone(now: Date, timezone: string): string | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now)
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((item) => item.type === type)?.value
    const year = part("year")
    const month = part("month")
    const day = part("day")

    return year && month && day ? `${year}-${month}-${day}` : null
  } catch (error) {
    if (error instanceof RangeError) {
      return null
    }
    throw error
  }
}

function isInRange(date: string, from: string | null, to: string | null) {
  const range = parseRange(from, to)
  return range !== null && date >= range.from && date <= range.to
}

function fallback(error?: string): ThemeResolution {
  return error ? { theme: DEFAULT_THEME, error } : { theme: DEFAULT_THEME }
}

export function resolveTheme({
  now = new Date(),
  previewDate,
  killSwitch = false,
  themes = SEASON_THEMES,
}: ResolveThemeOptions = {}): ThemeResolution {
  if (killSwitch) {
    return fallback()
  }

  if (previewDate && !isCalendarDate(previewDate)) {
    return fallback("Invalid SEASON_PREVIEW_DATE; using the default theme.")
  }

  const enabledThemes = themes.filter((theme) => theme.enabled)
  const invalidTheme = enabledThemes.find((theme) => !isValidTheme(theme))
  if (invalidTheme) {
    return fallback(`Season theme "${invalidTheme.id}" has invalid or overlapping configuration.`)
  }

  const themeRanges = enabledThemes
    .map((theme) => parseRange(theme.from, theme.to))
    .filter((range): range is DateRange => range !== null)
  if (rangesOverlap(themeRanges)) {
    return fallback("Enabled season theme date ranges overlap; using the default theme.")
  }

  const matchingThemes = enabledThemes.filter((theme) => {
    const date = previewDate ?? dateInTimezone(now, theme.timezone)
    return date ? isInRange(date, theme.from, theme.to) : false
  })

  if (matchingThemes.length > 1) {
    return fallback("Season theme date ranges overlap; using the default theme.")
  }

  const [selectedTheme] = matchingThemes
  if (!selectedTheme) {
    return fallback()
  }

  const date = previewDate ?? dateInTimezone(now, selectedTheme.timezone)
  const matchingPhases = selectedTheme.phases.filter((phase) =>
    date ? isInRange(date, phase.from, phase.to) : false
  )

  if (matchingPhases.length !== 1) {
    return fallback(
      `Season theme "${selectedTheme.id}" has no unique phase for ${date ?? "the current date"}.`
    )
  }

  return {
    theme: {
      id: selectedTheme.id,
      label: selectedTheme.label,
      active: true,
      timezone: selectedTheme.timezone,
      features: selectedTheme.features,
      lowStockThreshold: selectedTheme.lowStockThreshold,
      tokens: selectedTheme.tokens,
      badgeLabels: selectedTheme.badgeLabels,
      giftWrap: selectedTheme.giftWrap,
      milestones: selectedTheme.milestones ?? [],
      phase: matchingPhases[0],
    },
  }
}
