# SYA Deals Page — "The Gift Tag" (replaces the old /deals page)

## Apply (apply AFTER the festive-theme package)
1. Copy `src/modules/deals/` into your repo. REPLACES `templates/DealsTemplate.tsx`; everything else is new.
2. Copy `src/themes/` over the festive-theme versions (OVERWRITES 4 files, adds 1):
   types.ts, index.ts, seasons/seasons.css, seasons/festive-2026/index.ts  (overwritten)
   seasons/festive-2026/deals.css                                          (new)
3. Apply `patches/deals-page.diff` to `src/app/[countryCode]/(main)/deals/page.tsx`
   (full patched file is `patches/page.patched.tsx`; original CRLF line endings preserved).
4. REQUIRED, Tailwind v3: make sure tailwind.config `content` includes the themes folder, or the classes used by the
   season components (banner, gift guides) will not be generated:
       "./src/themes/**/*.{js,ts,jsx,tsx}"
   (src/modules is almost certainly already covered.)
5. Preview phases: SEASON_PREVIEW_DATE=2026-12-25 (next target: Boxing Day), 2026-12-26 (New Year),
   2027-01-02 (countdown hidden). SEASON_OVERRIDE=none shows the page with no season (plain "Today's Deals").

## What it does
- Hero: festive backdrop, phase-aware copy, baubles + snow (desktop only), countdown to the NEXT milestone
  (Christmas -> Boxing Day -> New Year); hidden after 1 Jan. Countdown space is reserved to avoid layout shift.
- Gift finder: budget chips (Under K500 / Under K1,000 / K1,000+) + top-level category chips. Instant, in-browser.
  Chips combine; results show with "Show more". Edit tiers in `lib/deals.ts` (BUDGET_TIERS).
- Sections (server-chosen, no product repeated): Biggest savings (sorted by % off) -> Gifts under K500 (random)
  -> Festive picks (random) -> Pick up where you left off (this device's history).
  "Random" is seeded by today's Lusaka date: stable all day, rotates daily.
- Friendly empty state if nothing is discounted. Outside a season: same layout, neutral copy, no decoration/countdown.
- New "gift tag" card: % badge, tag-shaped "Save K__" label, From-price handling, struck-through original.
  Cards link to the product page (quick-add comes with the category-page work).

## Assumptions to verify
- Prices are Medusa major units (ZMK 395 = 395). Tier thresholds compare against the LOWEST variant price.
- The page fetches max 100 products (same as before). If the catalogue is larger, raise `limit`, or paginate server-side.
- `fields` in page.tsx trims the response; if your listProducts wraps/overrides `fields`, drop that line.
- Top-level categories are those without a parent; products in child categories count toward their top-level parent.
- Chip labels use "K" (kwacha) while product prices render as "ZMK ..."; edit labels if you want them to match.
- Not built/run against your repo. The selection logic was tested with sample data (stable per day, rotates daily,
  no duplicates, tiers correct).
