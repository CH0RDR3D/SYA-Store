import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Shown when no season is active, so the "Seasonal offers" link never dead-ends. */
export default function SeasonalEmpty() {
  return (
    <div className="min-h-[60vh] px-4 py-16" style={{ background: "var(--bg-base)" }}>
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--nav-border)] px-6 py-12 text-center" style={{ background: "var(--bg-card)" }}>
        <p className="text-4xl" aria-hidden="true">🎁</p>
        <h1 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)]">No seasonal offers right now</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">We're between seasons. Today's deals and the full store are always open.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LocalizedClientLink href="/deals" className="rounded-lg bg-amber-400 px-6 py-3 text-sm font-bold text-black hover:bg-amber-300">See today's deals</LocalizedClientLink>
          <LocalizedClientLink href="/store" className="rounded-lg border border-[var(--nav-border)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] hover:border-amber-400">Browse the store</LocalizedClientLink>
        </div>
      </div>
    </div>
  )
}
