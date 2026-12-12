import type { GiftGuide, HeroSlide, Season } from "../../types"

// NOTE: copy below makes no discount claims — nothing is promised that the client hasn't confirmed.
// Add real offers / delivery cut-off dates to `announcement.text` once the client decides them.

const q = (term: string) => `/store?q=${encodeURIComponent(term)}`

const GUIDES_GIFTING: GiftGuide[] = [
  { emoji: "🍳", title: "For the Home Chef", subtitle: "Air fryers, blenders & kettles", href: q("air fryer") },
  { emoji: "💆‍♀️", title: "Pamper Hamper", subtitle: "Skincare, beauty & hair tools", href: "/categories/healthandbeauty" },
  { emoji: "☀️", title: "Power Up the Home", subtitle: "Green energy essentials", href: q("solar") },
  { emoji: "🎁", title: "Smart Gifts, Small Budgets", subtitle: "Lowest prices first", href: "/store?sortBy=price_asc" },
]

const GUIDES_NEW_YEAR: GiftGuide[] = [
  { emoji: "🍽️", title: "Kitchen Refresh", subtitle: "Cook better in the new year", href: q("kitchen") },
  { emoji: "🏠", title: "Home Essentials", subtitle: "Small upgrades, big difference", href: "/store" },
  { emoji: "🔋", title: "Green Energy", subtitle: "Stay powered all year", href: q("solar") },
  { emoji: "✨", title: "Beauty Reset", subtitle: "Start the year glowing", href: "/categories/healthandbeauty" },
]

const slide = (id: number, s: Omit<HeroSlide, "id">): HeroSlide => ({ id, ...s })

export const festive2026: Season = {
  id: "festive-2026",
  label: "Festive Season 2026/27",
  from: "2026-12-01",
  to: "2027-01-10",
  decor: { lights: true },
  milestones: [
    { id: "christmas", label: "Christmas", at: "2026-12-25T00:00:00+02:00" },
    { id: "boxing-day", label: "Boxing Day", at: "2026-12-26T00:00:00+02:00" },
    { id: "new-year", label: "New Year", at: "2027-01-01T00:00:00+02:00" },
  ],
  copy: {
    dealsLabel: "🎄 Deals",
    footerGreeting: "Season's greetings from the SYA family 🎄",
  },
  phases: [
    {
      id: "christmas-run-up",
      from: "2026-12-01",
      to: "2026-12-24",
      announcement: {
        text: "🎄 Christmas gifting is open — same-day delivery across Lusaka",
        href: "/store",
        countdownTo: "2026-12-25T00:00:00+02:00",
        countdownLabel: "Christmas in",
      },
      deals: {
        eyebrow: "🎄 Festive Deals",
        title: "Gifts & Deals for Everyone on Your List",
        subtitle: "Warm up the season with great finds for the whole family, delivered same-day across Lusaka.",
        picksTitle: "Festive picks",
        picksSubtitle: "A fresh selection every day",
      },
      giftGuidesTitle: "Gifts they'll love",
      giftGuidesSubtitle: "Find something for everyone at the table",
      giftGuides: GUIDES_GIFTING,
      heroSlides: [
        slide(1, { tag: "Festive Season", title: "Gifts That Bring Everyone Together", subtitle: "Find something thoughtful for every person on your list.", cta: "Shop Gifts", link: "/store" }),
        slide(2, { tag: "Home for Christmas", title: "Make Home the Best Part of the Season", subtitle: "Kitchen and home favourites for the biggest meal of the year.", cta: "Shop Kitchen", link: "/store?q=kitchen" }),
        slide(3, { tag: "Treat Someone", title: "Pamper Hampers, Made Easy", subtitle: "Beauty and wellness picks that feel like a treat.", cta: "Shop Beauty", link: "/categories/healthandbeauty" }),
      ],
    },
    {
      id: "christmas-day",
      from: "2026-12-25",
      to: "2026-12-25",
      announcement: { text: "🎅 Merry Christmas from all of us at SYA Store" },
      deals: {
        eyebrow: "Merry Christmas",
        title: "Merry Christmas from the SYA Family",
        subtitle: "Wishing you a warm and joyful day. The deals will be here whenever you are ready.",
        picksTitle: "Treat yourself",
        picksSubtitle: "A fresh selection every day",
      },
      giftGuidesTitle: "Still looking for a gift?",
      giftGuidesSubtitle: "Treat yourself, or someone you love",
      giftGuides: GUIDES_GIFTING,
      heroSlides: [
        slide(1, { tag: "Merry Christmas", title: "Wishing You a Warm & Joyful Christmas", subtitle: "Thank you for being part of the SYA family.", cta: "Browse the Store", link: "/store" }),
      ],
    },
    {
      id: "boxing-day",
      from: "2026-12-26",
      to: "2026-12-26",
      announcement: { text: "🎁 Boxing Day — see today's deals", href: "/deals" },
      deals: {
        eyebrow: "🎁 Boxing Day",
        title: "Boxing Day Deals",
        subtitle: "Treat yourself after the big day. See what is on today.",
        picksTitle: "Boxing Day picks",
        picksSubtitle: "A fresh selection every day",
      },
      giftGuidesTitle: "Boxing Day picks",
      giftGuidesSubtitle: "Treat yourself after the big day",
      giftGuides: GUIDES_GIFTING,
      heroSlides: [
        slide(1, { tag: "Boxing Day", title: "Boxing Day Is for Treating Yourself", subtitle: "Check today's deals before they're gone.", cta: "See Deals", link: "/deals" }),
        slide(2, { tag: "Fresh Finds", title: "New Arrivals to Start the Week", subtitle: "The latest products, just landed.", cta: "Shop New", link: "/store?sortBy=created_at" }),
      ],
    },
    {
      id: "new-year",
      from: "2026-12-27",
      to: "2027-01-10",
      announcement: { text: "✨ New year, new home — kitchen, appliances & green energy", href: "/store" },
      deals: {
        eyebrow: "✨ New Year",
        title: "New Year, New Home",
        subtitle: "Fresh finds for a fresh start: kitchen, appliances and green energy.",
        picksTitle: "Fresh-start picks",
        picksSubtitle: "A fresh selection every day",
      },
      giftGuidesTitle: "A fresh start for your home",
      giftGuidesSubtitle: "Small upgrades to carry you through the year",
      giftGuides: GUIDES_NEW_YEAR,
      heroSlides: [
        slide(1, { tag: "Happy New Year", title: "New Year, New Home", subtitle: "Upgrade the everyday things you use most.", cta: "Start Shopping", link: "/store" }),
        slide(2, { tag: "Fresh Start", title: "Cook, Clean, Power Up", subtitle: "Appliances and green energy essentials for the year ahead.", cta: "Shop Appliances", link: "/store?q=appliances" }),
      ],
    },
  ],
}
