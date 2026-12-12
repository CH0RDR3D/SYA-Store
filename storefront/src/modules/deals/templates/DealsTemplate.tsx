import type { DealsData } from "../lib/deals"
import DealsExperience from "../components/deals-experience"
import DealsHero from "../components/deals-hero"

/** Server component. All product selection already happened in buildDealsData(). */
export default function DealsTemplate(props: DealsData) {
  return (
    <div className="min-h-screen py-6 md:py-10" style={{ background: "var(--bg-base,var(--app-bg,#f5f7fb))" }}>
      <div className="mx-auto mb-8 max-w-7xl px-4">
        <DealsHero />
      </div>
      <DealsExperience {...props} />
    </div>
  )
}
