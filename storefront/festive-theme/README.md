# Festive theme assets

The seasonal hero slides are configured in `src/themes/seasons/festive-2026/index.ts`.
Replace the imported hero assets there to change campaign imagery; the hero component
renders the configured image with Next.js `Image`. Optimized campaign WebP files live
in `src/assets/images/hero/`.

The string-light divider is gated by the theme's `stringLights` feature and styled
with theme tokens in `public/themes/warm-gathering.css`. It is hidden on smaller
screens and when the seasonal theme is inactive.

Run `npx tsc --noEmit` and `npm run build:next` from `storefront` to validate changes.
