"use client"

import { useSeason } from "../season-context"

export default function SeasonLights() {
  const theme = useSeason()
  if (!theme.active || !theme.features.stringLights) return null

  const bulbPositions = Array.from({ length: 15 }, (_, index) => 48 + index * 96)

  return (
    <div className="season-lights" aria-hidden="true">
      <svg
        className="season-lights-svg"
        viewBox="0 0 1440 14"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path className="season-lights-cord" d="M0 2H1440" />
        {bulbPositions.map((x) => (
          <g className="season-lights-bulb" key={x}>
            <path className="season-lights-drop" d={`M${x} 2v3`} />
            <circle className="season-lights-globe" cx={x} cy="8" r="3" />
            <circle
              className="season-lights-highlight"
              cx={x - 1}
              cy="7"
              r="0.8"
            />
          </g>
        ))}
      </svg>
    </div>
  )
}
