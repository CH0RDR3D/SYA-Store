import { resolveTheme } from "themes"

/** Same resolution as the root layout (env overrides included), so the page and the site theme always agree. */
export function getActiveSeason() {
  return resolveTheme({
    killSwitch: process.env.SEASON_OVERRIDE === "none",
    previewDate: process.env.SEASON_PREVIEW_DATE,
  }).theme
}
