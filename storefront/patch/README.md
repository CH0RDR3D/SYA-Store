# Seasonal Offers: route and relevance reference

The page is integrated at `/seasonal-offers`. Desktop and mobile navigation show
the seasonal link only while an active theme provides a navigation label. The
page uses the active theme's ID to select its offer config; keep `seasonId` in
`config/festive-2026.ts` aligned with that theme ID (`warm-gathering`).

## How a product is ranked (score out of 100, then +/-4 daily jitter)
merchant tag 30 · category fit 25 · keyword fit 15 · discount depth 10 · gift-price fit 8 · popularity 7 · freshness 5
Weights are RELATIVE and auto-normalised to 100. Phases reshape them (config/festive-2026.ts):
  run-up: gift price up · Boxing Day: discount up (22) · New Year: category/keyword up, gift price down, green energy + kitchen favoured.
Popularity stays in place but switches on only when `totalOrders >= 10`; until then its 7 points are redistributed
proportionally across the other signals. (lib/popularity.ts is the stub to fill in later with a custom Medusa STORE route.)

Hard filters (never shown): excluded tag · no price · no image · out of stock.
  In stock = inventory not managed, OR backorder allowed, OR quantity > 0. Unknown quantity counts as in stock (and is
  reported in ?debug=1) so a missing field can never blank the page.
Relevance gate: must match the occasion by category or keyword, or be pinned. (Fallback fills the page if too few qualify.)
Diversity: max 3 per top-level category in the top 12 (pinned items bypass).
Stable top 12: same ranking all day (seeded by the Lusaka date); +/-4 jitter rotates near-ties day to day.
Personal boost: up to +5 points from categories viewed on THIS device (localStorage only), re-ranking the 24
  server-chosen candidates after load. No history -> no change. Nothing is sent anywhere.
Big-ticket items: gift-price fit drops to 0 above K2,500, but the "Home Upgrades" room ignores gift price entirely.

## Manual override from Medusa Admin (Products -> Tags)
- `season:festive`  -> PINS the product into Top picks (first, ahead of the score; bypasses the category cap).
- `season:exclude`  -> hides it from this page.
Tags are matched case-insensitively. For the next season add its own tag (config.adminTag).

## Rooms (config/festive-2026.ts)
Seasonal savings · Host the Feast · Pamper & Glow · Home Upgrades · Power the Celebration · Treats Under K500.
Room order changes by phase. No product appears twice on the page. A room with < 2 items is hidden.

## Preview / debug
- SEASON_PREVIEW_DATE=2026-12-25 | 2026-12-26 | 2026-12-28 to see each phase. SEASON_OVERRIDE=none -> "between seasons" screen.
- `/seasonal-offers?debug=1` (development only; ignored in production) shows pool size, exclusions, normalised weights
  and a per-signal score breakdown for the top 30. Use it to tune weights/keywords on real data.

## Tuning cheatsheet
weights / keywords / categoryFit / rooms / giftBand / tags .... config/festive-2026.ts
top-12 size, caps, jitter, boost, min orders .................... lib/constants.ts
Next season: copy config/festive-2026.ts, change ids/tags/rooms, register it in config/index.ts.

## Verified here / not verified
- Engine tested on a 62-product synthetic catalogue: 25 checks pass (stock hiding, exclude + pin tags incl. case/whitespace,
  pin bypasses cap, popularity off at 9 orders and on at 10, weights sum to 100, same-day determinism independent of API order,
  day-to-day top-12 overlap ~0.7, phase shifts, rooms no duplicates, boost <= 5, zero boost == server result).
- All new files type-check under `tsc --strict` against stubbed React/Next/Medusa types. Not built or run in your repo.
- Assumes Medusa returns tags, categories, created_at, calculated_price and inventory fields for the `fields` string in
  page.tsx. If your listProducts overrides `fields`, check ?debug=1: "inventory unknown" / empty pool tell you immediately.
- Pool is the first 100 products (as on the deals page). Larger catalogues need a higher limit or paging.
