"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import FeedbackSurvey from "@modules/common/components/feedback-survey"

interface FeedbackBannerProps {
  className?: string
  containerClassName?: string
  variant?: "default" | "compact"
}

export default function FeedbackBanner({
  className = "",
  containerClassName = "",
  variant = "default",
}: FeedbackBannerProps) {
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false)
  const router = useRouter()

  // Close modal on Escape and lock background scrolling
  useEffect(() => {
    if (!feedbackModalOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFeedbackModalOpen(false)
    }
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [feedbackModalOpen])

  const handleFeedbackClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      router.push("/feedback")
      return
    }
    setFeedbackModalOpen(true)
  }
  const compact = variant === "compact"

  return (
    <div className={containerClassName}>
      <div
        className={`relative flex w-full items-center justify-between overflow-hidden rounded-2xl ${compact ? "gap-4 px-4 py-4 sm:px-6" : "px-6 py-6 sm:px-8 md:py-8"} ${className}`}
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--surface-border)",
        }}
      >
        <div className={`relative z-10 ${compact ? "min-w-0" : "max-w-lg"}`}>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            We value your opinion
          </p>
          <h3 className={`${compact ? "text-base sm:text-lg" : "text-2xl text-[var(--text-primary)] md:text-3xl"} font-bold`}>
            {compact ? "Help us make your next visit better" : "Tell us about your experience with SYA"}
          </h3>
          {!compact && (
            <p className="mb-5 mt-3 text-sm text-[var(--text-secondary)]">
            Your feedback helps us improve our products, service, and delivery experience. It only takes a minute to complete.
            </p>
          )}
          <button
            type="button"
            onClick={handleFeedbackClick}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-bold text-black transition hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${compact ? "mt-3 sm:mt-0" : "mt-1"}`}
          >
            <span>{compact ? "Share feedback" : "Give feedback"}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </button>
        </div>

        {!compact && (
          <div
            className="pointer-events-none absolute -right-20 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full opacity-10 blur-3xl"
            style={{ background: "var(--accent)" }}
          />
        )}
      </div>

      {/* Feedback Modal — full-screen takeover */}
      {feedbackModalOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex flex-col">
          {/* Modal panel */}
          <div className="flex-1 bg-zinc-950 flex flex-col overflow-hidden">
            {/* Header bar */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 shrink-0">
              <div>
                <h3 className="text-lg font-semibold text-white">Customer Feedback Form</h3>
                <p className="text-sm text-zinc-400">Help us improve your shopping experience</p>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackModalOpen(false)}
                className="text-zinc-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Survey component fills the rest */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <FeedbackSurvey onClose={() => setFeedbackModalOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
