"use client"

import { createContext, useContext } from "react"
import { DEFAULT_THEME } from "./index"
import type { ResolvedTheme } from "./types"

const ThemeContext = createContext<ResolvedTheme>(DEFAULT_THEME)

export function SeasonProvider({
  value,
  children,
}: {
  value: ResolvedTheme
  children: React.ReactNode
}) {
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useSeason = () => useContext(ThemeContext)
