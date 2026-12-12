"use client"

import { useEffect } from "react"

type NetworkInformation = {
  saveData?: boolean
  effectiveType?: string
  addEventListener?: (type: "change", listener: () => void) => void
  removeEventListener?: (type: "change", listener: () => void) => void
}

export default function SeasonMotionSettings() {
  useEffect(() => {
    const connection = (
      navigator as Navigator & { connection?: NetworkInformation }
    ).connection
    if (!connection) {
      return
    }

    const update = () => {
      const slow =
        connection.saveData ||
        /^(slow-2g|2g)$/.test(connection.effectiveType ?? "")
      if (slow) {
        document.documentElement.setAttribute("data-slow-connection", "")
      } else {
        document.documentElement.removeAttribute("data-slow-connection")
      }
    }

    update()
    connection.addEventListener?.("change", update)
    return () => {
      connection.removeEventListener?.("change", update)
      document.documentElement.removeAttribute("data-slow-connection")
    }
  }, [])

  return null
}
