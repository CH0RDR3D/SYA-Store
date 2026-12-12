import type { GiftGuide, HeroSlide, SeasonalThemeConfig, ThemePhase } from "../../types"
import christmasGathering from "../../../assets/images/hero/festivehero (1).jpg"
import christmasHome from "../../../assets/images/hero/warm-gathering-home.webp"
import newYearHome from "../../../assets/images/hero/new-year-home.webp"

const search = (term: string) => `/store?q=${encodeURIComponent(term)}`

const christmasGuides: GiftGuide[] = [
  {
    title: "For the home cook",
    subtitle: "Kitchen tools and everyday appliances",
    href: search("kitchen"),
  },
  {
    title: "For a more comfortable home",
    subtitle: "Useful pieces for everyday living",
    href: search("home"),
  },
  {
    title: "For a little self-care",
    subtitle: "Beauty and wellness essentials",
    href: "/categories/healthandbeauty",
  },
  {
    title: "For a fresh start",
    subtitle: "Explore practical gifts for the year ahead",
    href: "/store",
  },
]

const slides = (items: HeroSlide[]): HeroSlide[] => items

const christmasRunUp: ThemePhase = {
  id: "christmas-run-up",
  from: "2026-12-12",
  to: "2026-12-27",
  navDealsLabel: "Seasonal offers",
  announcement: {
    enabled: false,
    text: "Gifts that bring everyone to the table",
  },
  promotion: {
    enabled: false,
    text: null,
  },
  heroSlides: slides([
    {
      id: "gather",
      tag: "Warm Gathering",
      title: "Gifts that bring everyone to the table",
      subtitle: "Thoughtful finds for the people and moments that make a home.",
      image: christmasGathering.src,
      cta: "Explore gifts",
      href: "/store",
    },
    {
      id: "home",
      tag: "Make room for good moments",
      title: "Make home the best part of the season",
      subtitle: "Find practical favourites for the heart of the home.",
      image: christmasHome.src,
      cta: "Explore home",
      href: search("home"),
    },
  ]),
  giftGuidesTitle: "Find something for everyone",
  giftGuidesSubtitle: "Browse considered picks for the people closest to you.",
  giftGuides: christmasGuides,
  deliveryCutoff: {
    enabled: false,
    text: null,
    target: null,
  },
  footerGreeting: "Warm wishes from the SYA Store team",
  sectionDivider: "Gather around",
}

const newYear: ThemePhase = {
  id: "new-year",
  from: "2026-12-28",
  to: "2027-01-12",
  navDealsLabel: "New year picks",
  announcement: null,
  promotion: {
    enabled: false,
    text: null,
  },
  heroSlides: slides([
    {
      id: "new-home",
      tag: "A fresh start",
      title: "New Home, New Year",
      subtitle: "Explore useful upgrades for the rooms you live in every day.",
      image: newYearHome.src,
      cta: "Explore home",
      href: search("home"),
    },
  ]),
  giftGuidesTitle: "A fresh start for home",
  giftGuidesSubtitle: "Explore practical home and kitchen essentials.",
  giftGuides: christmasGuides,
  deliveryCutoff: null,
  footerGreeting: "Wishing you a bright year ahead",
  sectionDivider: "Start with home",
}

export const warmGatheringTheme: SeasonalThemeConfig = {
  id: "warm-gathering",
  label: "Warm Gathering",
  enabled: true,
  timezone: "Africa/Lusaka",
  from: "2026-12-12",
  to: "2027-01-12",
  features: {
    productBadges: true,
    quickAdd: true,
    santaHat: true,
    stringLights: true,
    heroSparkles: true,
    ribbonDivider: true,
    cartCelebration: true,
    giftWrap: false,
  },
  lowStockThreshold: 3,
  tokens: {
    accent: "#1f7a4d",
    accentHover: "#286c4e",
    appBg: "#f7f6f0",
    appBgDark: "#07130f",
    appFg: "#17231d",
    appFgDark: "#f1ece0",
    surface: "#fbfaf6",
    surfaceDark: "#0a1c15",
    surfaceCard: "#ffffff",
    surfaceCardDark: "#0d1f18",
    surfaceBorder: "#e5dfcf",
    surfaceBorderDark: "rgba(232, 195, 106, 0.22)",
    navBg: "rgba(255, 255, 255, 0.92)",
    navBgDark: "rgba(7, 19, 15, 0.92)",
    navBorder: "rgba(23, 35, 29, 0.12)",
    navBorderDark: "rgba(232, 195, 106, 0.22)",
    badgeBg: "#b42318",
    heroOverlay:
      "linear-gradient(90deg, rgba(7, 19, 15, 0.88), rgba(7, 19, 15, 0.48) 58%, rgba(7, 19, 15, 0.12))",
    heroText: "#fffaf0",
    heroTextMuted: "rgba(255, 250, 240, 0.82)",
    heroBorder: "rgba(232, 195, 106, 0.55)",
    green: "#1f7a4d",
    greenDeep: "#0b2a1e",
    gold: "#e8c36a",
    red: "#b42318",
  },
  badgeLabels: {
    new: "New",
    deal: "Deal",
    lowStock: "Low stock",
  },
  giftWrap: {
    enabled: false,
    status: "pending",
  },
  phases: [christmasRunUp, newYear],
}
