"use client"

import { useEffect, useRef, useState } from "react"

export default function ScrollAwareHeader({
  children,
}: {
  children: React.ReactNode
}) {
  const [isHidden, setIsHidden] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let previousScrollY = window.scrollY

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const movingDown = currentScrollY > previousScrollY + 4
      const movingUp = currentScrollY < previousScrollY - 4
      const focusIsInside = containerRef.current?.contains(
        document.activeElement
      )

      if (movingUp || currentScrollY <= 80) {
        setIsHidden(false)
      } else if (movingDown && !focusIsInside) {
        setIsHidden(true)
      }

      previousScrollY = currentScrollY
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div
      ref={containerRef}
      className={`sticky top-0 z-50 transition-transform duration-200 motion-reduce:transition-none ${
        isHidden ? "-translate-y-full" : "translate-y-0"
      }`}
      aria-hidden={isHidden || undefined}
      inert={isHidden ? true : undefined}
    >
      {children}
    </div>
  )
}
