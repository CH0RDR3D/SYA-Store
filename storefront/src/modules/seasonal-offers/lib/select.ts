/** Pure selection helpers. Shared by the server (initial render) and the browser (personal boost). */
export type Rankable = { id: string; score: number; pinned: boolean; topCategoryIds: string[] }

export function rank<T extends Rankable>(list: T[], boost: (i: T) => number = () => 0): T[] {
  return [...list].sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) ||
      b.score + boost(b) - (a.score + boost(a)) ||
      a.id.localeCompare(b.id)
  )
}

/** Take items in order, at most `cap` per top-level category (pinned items bypass the cap). Fill if short. */
export function selectDiverse<T extends Rankable>(sorted: T[], n: number, cap: number): T[] {
  const out: T[] = []
  const used = new Set<string>()
  const per = new Map<string, number>()
  for (const i of sorted) {
    if (out.length >= n) break
    const k = i.topCategoryIds[0] ?? "none"
    const c = per.get(k) ?? 0
    if (i.pinned || c < cap) {
      out.push(i)
      used.add(i.id)
      per.set(k, c + 1)
    }
  }
  for (const i of sorted) {
    if (out.length >= n) break
    if (!used.has(i.id)) {
      out.push(i)
      used.add(i.id)
    }
  }
  return out
}
