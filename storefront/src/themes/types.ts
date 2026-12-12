export type HeroSlide = {
  id: string
  tag: string
  title: string
  subtitle: string
  cta: string
  href: string
  image?: string
}

export type GiftGuide = {
  title: string
  subtitle: string
  href: string
}

export type AnnouncementSlot = {
  enabled: boolean
  text: string | null
  href?: string
  countdown?: {
    enabled: boolean
    target: string | null
    label: string
  }
}

export type PromotionSlot = {
  enabled: boolean
  text: string | null
  href?: string
}

export type DealsCopy = {
  eyebrow: string
  title: string
  subtitle: string
  picksTitle: string
  picksSubtitle: string
}

export type Milestone = {
  id: string
  label: string
  at: string
}

export type ThemePhase = {
  id: string
  from: string | null
  to: string | null
  navDealsLabel?: string
  deals?: DealsCopy | null
  announcement?: AnnouncementSlot | null
  promotion?: PromotionSlot | null
  heroSlides: HeroSlide[]
  giftGuidesTitle?: string | null
  giftGuidesSubtitle?: string | null
  giftGuides?: GiftGuide[]
  deliveryCutoff?: {
    enabled: boolean
    text: string | null
    target: string | null
  } | null
  footerGreeting?: string | null
  sectionDivider?: string | null
}

export type ThemeFeatures = {
  productBadges: boolean
  quickAdd: boolean
  santaHat: boolean
  stringLights: boolean
  heroSparkles: boolean
  ribbonDivider: boolean
  cartCelebration: boolean
  giftWrap: boolean
  dealsSnow: boolean
  dealsBaubles: boolean
  dealsCountdown: boolean
}

export type ThemeTokens = {
  accent: string
  accentHover: string
  appBg: string
  appBgDark: string
  appFg: string
  appFgDark: string
  surface: string
  surfaceDark: string
  surfaceCard: string
  surfaceCardDark: string
  surfaceBorder: string
  surfaceBorderDark: string
  navBg: string
  navBgDark: string
  navBorder: string
  navBorderDark: string
  badgeBg: string
  heroOverlay: string
  heroText: string
  heroTextMuted: string
  heroBorder: string
  green: string
  greenDeep: string
  gold: string
  red: string
}

export type BadgeLabels = {
  new: string
  deal: string
  lowStock: string
  dailyPick: string
}

export type SeasonalThemeConfig = {
  id: string
  label: string
  enabled: boolean
  timezone: string
  from: string | null
  to: string | null
  features: ThemeFeatures
  lowStockThreshold: number
  tokens: ThemeTokens
  badgeLabels: BadgeLabels
  giftWrap: {
    enabled: boolean
    status: "pending" | "available"
  }
  milestones?: Milestone[]
  phases: ThemePhase[]
}

export type ResolvedTheme = {
  id: string
  label: string
  active: boolean
  timezone: string
  features: ThemeFeatures
  lowStockThreshold: number
  tokens: ThemeTokens
  badgeLabels: BadgeLabels
  giftWrap: SeasonalThemeConfig["giftWrap"]
  milestones: Milestone[]
  phase?: ThemePhase
}

export type ThemeResolution = {
  theme: ResolvedTheme
  error?: string
}
