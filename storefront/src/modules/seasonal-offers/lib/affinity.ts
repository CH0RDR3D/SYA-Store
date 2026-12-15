import { AFFINITY_BOOST_MAX } from "./constants"

/**
 * Personal boost from THIS device's viewing history (localStorage clicks: productId -> count).
 * Returns null when there is no usable history. Nothing leaves the browser.
 */
export function makeBoost(clicks: Record<string, number>, affinity: Record<string, string[]>) {
  const byCat = new Map<string, number>()
  for (const [id, n] of Object.entries(clicks ?? {})) {
    if (!(n > 0)) continue
    for (const c of affinity[id] ?? []) byCat.set(c, (byCat.get(c) ?? 0) + n)
  }
  const max = Math.max(0, ...Array.from(byCat.values()))
  if (!max) return null
  return (i: { topCategoryIds: string[] }) =>
    AFFINITY_BOOST_MAX * Math.max(0, ...i.topCategoryIds.map((c) => (byCat.get(c) ?? 0) / max))
}
