"use client"

import { useEffect, useRef, useState } from "react"
import { CART_ADDED_EVENT } from "@lib/events/cart-added"
import { useSeason } from "../season-context"

const particles = Array.from({ length: 12 }, (_, index) => index)

export default function CartCelebration() {
  const theme = useSeason()
  const isSeasonActive = theme.active
  const celebrationEnabled = theme.features.cartCelebration
  const [message, setMessage] = useState("")
  const [showConfetti, setShowConfetti] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    const dismiss = () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      setMessage("")
      setShowConfetti(false)
    }

    const handleCartAdded = (event: Event) => {
      const detail = (event as CustomEvent<{ title?: unknown }>).detail
      const title = detail?.title
      if (typeof title !== "string" || !title.trim()) {
        return
      }

      setMessage(`${title} added to your cart`)
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      const connection = (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string }
        }
      ).connection
      const slowConnection =
        connection?.saveData ||
        /^(slow-2g|2g)$/.test(connection?.effectiveType ?? "")
      setShowConfetti(
        isSeasonActive &&
          celebrationEnabled &&
          !reducedMotion &&
          !slowConnection
      )

      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(dismiss, 2600)
    }

    window.addEventListener(CART_ADDED_EVENT, handleCartAdded)
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, handleCartAdded)
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [celebrationEnabled, isSeasonActive])

  if (!message) {
    return null
  }

  return (
    <div className="season-cart-feedback" aria-live="polite" role="status">
      {showConfetti && (
        <span className="season-confetti" aria-hidden="true">
          {particles.map((particle) => (
            <i key={particle} className="season-confetti-piece" />
          ))}
        </span>
      )}
      <span className="season-cart-feedback-message">{message}</span>
      <button
        type="button"
        className="season-cart-feedback-dismiss"
        aria-label="Dismiss cart notification"
        onClick={() => {
          if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current)
            timeoutRef.current = null
          }
          setMessage("")
          setShowConfetti(false)
        }}
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" />
        </svg>
      </button>
    </div>
  )
}
