import SeasonalExperience from "../components/seasonal-experience"
import SeasonalHero from "../components/seasonal-hero"
import DebugPanel from "../components/debug-panel"
import type { SeasonalData } from "../lib/types"

type Props = {
  data: SeasonalData
  hero: { eyebrow: string; title: string; subtitle: string }
  timeline: { phaseId: string; label: string }[]
  currentPhaseId: string
}

/** Server component: all ranking already happened in buildSeasonalData(). */
export default function SeasonalTemplate({ data, hero, timeline, currentPhaseId }: Props) {
  return (
    <div className="min-h-screen py-6 md:py-10" style={{ background: "var(--bg-base)" }}>
      <div className="mx-auto mb-8 max-w-7xl px-4">
        <SeasonalHero copy={hero} timeline={timeline} currentPhaseId={currentPhaseId} />
      </div>
      {data.debug && <div className="px-4"><DebugPanel info={data.debug} /></div>}
      <SeasonalExperience data={data} />
    </div>
  )
}
