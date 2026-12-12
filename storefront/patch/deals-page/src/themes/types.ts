// Season theme module — types. Everything here must stay JSON-serialisable
// because the resolved season is passed from a server layout to client components.

export type HeroSlide = {
  id: number
  tag: string
  title: string
  subtitle: string
  cta: string
  link: string
  /** Optional. No image => the theme's CSS backdrop (.season-hero-bg) is used. */
  image?: string
}

export type GiftGuide = { emoji: string; title: string; subtitle: string; href: string }

export type DealsCopy = {
  eyebrow: string
  title: string
  subtitle: string
  picksTitle?: string
  picksSubtitle?: string
}

/** A dated event the deals-page countdown counts down to (ISO with offset, e.g. 2026-12-25T00:00:00+02:00). */
export type Milestone = { id: string; label: string; at: string }

export type SeasonPhase = {
  id: string
  /** Inclusive, YYYY-MM-DD, Africa/Lusaka time */
  from: string
  to: string
  announcement: { text: string; href?: string; countdownTo?: string; countdownLabel?: string }
  heroSlides?: HeroSlide[]
  deals?: DealsCopy
  giftGuidesTitle?: string
  giftGuidesSubtitle?: string
  giftGuides?: GiftGuide[]
}

export type Season = {
  id: string // also the data-theme value and the CSS scope
  label: string
  from: string
  to: string
  decor: { lights: boolean }
  copy: { dealsLabel: string; footerGreeting: string }
  /** Countdown targets, any order. After the last one passes the countdown is hidden. */
  milestones?: Milestone[]
  phases: SeasonPhase[]
}

export type ActiveSeason = {
  id: string
  label: string
  decor: Season["decor"]
  copy: Season["copy"]
  milestones: Milestone[]
  phase: Omit<SeasonPhase, "from" | "to">
}
