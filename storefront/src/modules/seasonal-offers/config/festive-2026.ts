import type { OffersConfig } from "./types"

/**
 * Festive 2026/27 relevance rules. Everything tunable lives here: weights, which categories suit the
 * occasion, keywords, rooms, and how each phase shifts the emphasis. Tag names are what you type in Medusa Admin.
 */
export const festive2026Offers: OffersConfig = {
  seasonId: "warm-gathering",
  adminTag: "season:festive",
  excludeTag: "season:exclude",

  baseWeights: { merchant: 30, category: 25, keyword: 15, discount: 10, giftPrice: 8, popularity: 7, freshness: 5 },

  // Category fit for the occasion (keys are lowercase letters/digits fragments of category names or handles)
  categoryFit: {
    kitchenware: 1, cookware: 1, dinnerware: 1, appliance: 0.9, health: 0.8, beauty: 0.8,
    homeelectronic: 0.6, greenenergy: 0.5, solar: 0.5, furniture: 0.35, office: 0.1,
  },
  keywords: [
    "gift", "hamper", "bundle", "combo", "set", "fryer", "kettle", "blender", "oven", "hot pot", "flask",
    "cutlery", "plate", "skin", "hair", "dryer", "curling", "clipper", "solar", "lantern", "speaker",
  ],

  // Price band that feels "giftable" (ZMK). Big-ticket items fall off to 0 by `max`.
  giftBand: { min: 60, idealFrom: 150, idealTo: 900, max: 2500 },

  rooms: [
    {
      id: "savings", emoji: "🏷️", title: "Seasonal savings", subtitle: "Discounted picks that fit the season",
      useGlobalFit: true, onlyOnSale: true, weights: { discount: 30 },
    },
    {
      id: "host", emoji: "🍽️", title: "Host the Feast", subtitle: "Cook, serve and celebrate together",
      categoryFit: { kitchenware: 1, cookware: 1, dinnerware: 1, appliance: 0.8 },
      keywords: ["fryer", "oven", "blender", "kettle", "pot", "pan", "plate", "cutlery", "serving", "flask", "gas"],
      weights: { giftPrice: 0 },
    },
    {
      id: "pamper", emoji: "💆‍♀️", title: "Pamper & Glow", subtitle: "Beauty and wellness treats",
      categoryFit: { health: 1, beauty: 1 },
      keywords: ["skin", "hair", "dryer", "clipper", "curling", "face", "scrub", "wash", "makeup", "lotion", "perfume"],
    },
    {
      id: "home", emoji: "🏠", title: "Home Upgrades", subtitle: "Bigger buys for a better home",
      categoryFit: { furniture: 1, homeelectronic: 0.9, appliance: 0.9, office: 0.5 },
      keywords: ["sofa", "table", "chair", "bed", "desk", "shelf", "tv", "fan", "heater", "iron"],
      weights: { giftPrice: 0 }, // big-ticket items are allowed here
    },
    {
      id: "power", emoji: "⚡", title: "Power the Celebration", subtitle: "Keep the lights on and the party going",
      categoryFit: { greenenergy: 1, solar: 1 },
      keywords: ["solar", "inverter", "battery", "lantern", "light", "led", "charger", "power", "generator"],
    },
    {
      id: "treats", emoji: "🎁", title: "Treats Under K500", subtitle: "Small gifts, big smiles",
      anyCategory: true, maxPrice: 500,
      weights: { category: 0, keyword: 0, giftPrice: 20, discount: 15, freshness: 10 },
    },
  ],

  timeline: [
    { phaseId: "christmas-run-up", label: "Christmas run-up" },
    { phaseId: "christmas-day", label: "Christmas Day" },
    { phaseId: "boxing-day", label: "Boxing Day" },
    { phaseId: "new-year", label: "New Year" },
  ],

  phases: {
    "christmas-run-up": {
      hero: {
        eyebrow: "🎄 Seasonal Offers",
        title: "Everything for a Warm, Joyful Christmas",
        subtitle: "Our season picks for hosting, gifting and treating the family, refreshed daily.",
      },
      weights: { giftPrice: 12, discount: 8 },
      roomOrder: ["host", "pamper", "savings", "treats", "home", "power"],
    },
    "christmas-day": {
      hero: {
        eyebrow: "Merry Christmas",
        title: "Merry Christmas from the SYA Family",
        subtitle: "Enjoy the day. Our seasonal picks are here whenever you are ready.",
      },
      roomOrder: ["treats", "savings", "host", "pamper", "home", "power"],
    },
    "boxing-day": {
      hero: {
        eyebrow: "🎁 Boxing Day",
        title: "Boxing Day Offers",
        subtitle: "Treat yourself. The season's best finds, with the savings up front.",
      },
      weights: { discount: 22, giftPrice: 3 },
      roomOrder: ["savings", "treats", "home", "host", "pamper", "power"],
    },
    "new-year": {
      hero: {
        eyebrow: "✨ New Year",
        title: "New Year, New Home",
        subtitle: "Fresh finds for a fresh start: kitchen, appliances and green energy.",
      },
      weights: { category: 30, keyword: 18, giftPrice: 3 },
      categoryFit: {
        greenenergy: 0.95, solar: 0.95, appliance: 1, kitchenware: 1, cookware: 0.9, furniture: 0.7,
        homeelectronic: 0.8, dinnerware: 0.7, health: 0.6, beauty: 0.6, office: 0.3,
      },
      roomOrder: ["home", "power", "host", "savings", "pamper", "treats"],
    },
  },
}
