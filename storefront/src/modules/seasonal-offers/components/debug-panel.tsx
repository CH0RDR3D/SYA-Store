import type { DebugInfo } from "../lib/types"

/** Development-only score breakdown (?debug=1). The page refuses to render it in production. */
export default function DebugPanel({ info }: { info: DebugInfo }) {
  const keys = Object.keys(info.weights) as (keyof DebugInfo["weights"])[]
  return (
    <details open className="mx-auto mb-8 max-w-7xl rounded-2xl border border-dashed border-amber-400/60 px-4 py-3 text-xs text-[var(--text-secondary)]">
      <summary className="cursor-pointer text-sm font-bold text-[var(--text-primary)]">Relevance debug (development only)</summary>
      <p className="mt-2">
        Phase <b>{info.phaseId}</b> · pool <b>{info.poolSize}</b> · excluded: tag {info.excluded.tag}, no price {info.excluded.noPrice}, no image {info.excluded.noImage}, out of stock {info.excluded.outOfStock} · inventory unknown on <b>{info.inventoryUnknown}</b> · popularity <b>{info.popularityActive ? "ON" : "off (redistributed)"}</b>
      </p>
      <p className="mt-1">Weights (sum 100): {keys.map((k) => `${k} ${info.weights[k]}`).join(" · ")}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <thead>
            <tr className="text-[var(--text-muted)]">
              <th className="py-1 pr-2">#</th><th className="pr-2">Product</th><th className="pr-2">Score</th>
              {keys.map((k) => <th key={k} className="pr-2">{k}</th>)}<th>jitter</th>
            </tr>
          </thead>
          <tbody>
            {info.top.map((t, i) => (
              <tr key={t.title + i} className="border-t border-[var(--nav-border)]">
                <td className="py-1 pr-2">{i + 1}</td>
                <td className="pr-2 font-semibold text-[var(--text-primary)]">{t.pinned ? "📌 " : ""}{t.title}</td>
                <td className="pr-2 font-bold">{t.score}</td>
                {keys.map((k) => <td key={k} className="pr-2">{t.breakdown[k]}</td>)}
                <td>{t.jitter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
