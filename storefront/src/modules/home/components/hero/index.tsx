"use client"

import React, { useState, useEffect, useCallback, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import type { StaticImageData } from "next/image"
import { useSeason } from "themes/season-context"
import type { HeroSlide } from "themes/types"
import hero1 from "../../../../assets/images/hero/festivehero (1).webp"
import hero2 from "../../../../assets/images/hero/festivehero (2).webp"
import hero3 from "../../../../assets/images/hero/festivehero (3).webp"
import hero4 from "../../../../assets/images/hero/festivehero (4).webp"
import hero5 from "../../../../assets/images/hero/festivehero (5).webp"

type Slide = Omit<HeroSlide, "image"> & { image?: string | StaticImageData }

const defaultSlides: Slide[] = [
  {
    id: "discovery",
    title: "Discover Something Different",
    subtitle: "Handpicked finds that bring style and function together.",
    image: hero1,
    cta: "Discover Now",
    href: "/store",
    tag: "Just Landed",
  },
  {
    id: "delivery",
    title: "Useful Finds for Everyday Life",
    subtitle: "Explore practical essentials for home, work, and the routines in between.",
    image: hero2,
    cta: "Browse the Store",
    href: "/store",
    tag: "Everyday Essentials",
  },
  {
    id: "essentials",
    title: "Everyday Essentials, Elevated",
    subtitle: "Designed to make daily living a little better.",
    image: hero3,
    cta: "Explore Range",
    href: "/store",
    tag: "Worth a Look",
  },
  {
    id: "modern-living",
    title: "Made for Modern Living",
    subtitle: "Smart choices for homes that never stand still.",
    image: hero4,
    cta: "Shop Now",
    href: "/store",
    tag: "Made to Stand Out",
  },
  {
    id: "favourites",
    title: "Find Your Next Favourite",
    subtitle: "Unique products you'll keep coming back to.",
    image: hero5,
    cta: "Shop Now",
    href: "/store",
    tag: "Rare Find",
  }
]

export default function HeroBanner() {
  const theme = useSeason()
  const slides: Slide[] =
    theme.phase?.heroSlides?.length ? theme.phase.heroSlides : defaultSlides
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  // Pause interval when out of viewport to save mobile CPU/battery
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const updateMotionPreference = () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      const narrowScreen = window.matchMedia("(max-width: 639px)").matches
      const connection = (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string }
        }
      ).connection
      const slowConnection =
        connection?.saveData ||
        /^(slow-2g|2g)$/.test(connection?.effectiveType ?? "")

      setMotionAllowed(!reducedMotion && !narrowScreen && !slowConnection)
    }

    updateMotionPreference()
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    )
    const narrowScreenQuery = window.matchMedia("(max-width: 639px)")
    reducedMotionQuery.addEventListener("change", updateMotionPreference)
    narrowScreenQuery.addEventListener("change", updateMotionPreference)
    window.addEventListener("resize", updateMotionPreference)
    return () => {
      reducedMotionQuery.removeEventListener("change", updateMotionPreference)
      narrowScreenQuery.removeEventListener("change", updateMotionPreference)
      window.removeEventListener("resize", updateMotionPreference)
    }
  }, [])

  useEffect(() => {
    if (!motionAllowed || isPaused || !isVisible || slides.length < 2) return
    const interval = setInterval(next, 7500)
    return () => clearInterval(interval)
  }, [isPaused, isVisible, motionAllowed, next, slides.length])

  const activeSlideIndex = current % slides.length

  return (
    <section
      ref={sectionRef}
      className="relative h-[clamp(28rem,54vw,46rem)] w-full overflow-hidden select-none"
      aria-roledescription="carousel"
      aria-label="Featured products"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {slides.map((slide, index) => {
        const isActive = index === activeSlideIndex

        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
          >
            {slide.image ? (
              <Image
                src={slide.image}
                alt=""
                fill
                sizes="100vw"
                className={`object-cover transition-transform duration-700 ease-out motion-reduce:transition-none ${isActive ? "scale-100" : "scale-[1.02]"
                  }`}
                priority={index === 0 && Boolean(slide.image)}
                loading={index === 0 && slide.image ? "eager" : "lazy"}
              />
            ) : (
              <div className="season-hero-bg absolute inset-0" />
            )}

            <div className="season-hero-overlay absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-transparent dark:from-black/80 dark:via-black/50 dark:to-transparent" />
            {theme.active && theme.features.heroSparkles && (
              <div className="season-hero-sparkles" aria-hidden="true" />
            )}

            <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-5 sm:px-8 lg:px-12">
              <div className="max-w-3xl">
              <span className="inline-block self-start px-3 py-1 bg-amber-400/90 text-black text-[10px] sm:text-xs font-bold uppercase tracking-widest rounded-full mb-4 sm:mb-6">
                {slide.tag}
              </span>

              <h1 className="max-w-3xl text-[clamp(2rem,4.4vw,4.25rem)] font-extrabold leading-[1.04] tracking-tight text-[var(--hero-fg,var(--text-primary))] drop-shadow-lg">
                {slide.title}
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--hero-fg-muted,var(--text-secondary))] sm:text-base sm:leading-7">
                {slide.subtitle}
              </p>

              <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <Link
                  href={slide.href}
                  tabIndex={isActive ? 0 : -1}
                  className="season-primary-action rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black shadow-lg transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                  {slide.cta}
                </Link>
                <Link
                  href="/store"
                  tabIndex={isActive ? 0 : -1}
                  className="rounded-xl border border-[var(--hero-border,var(--nav-border))] px-5 py-3 text-sm font-semibold text-[var(--hero-fg,var(--text-primary))] backdrop-blur-sm transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hero-border)] motion-reduce:transition-none dark:hover:bg-white/10"
                >
                  View All
                </Link>
              </div>
              </div>
            </div>
          </div>
        )
      })}

      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/30 text-[var(--hero-fg,var(--text-primary))] backdrop-blur-sm transition hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 motion-reduce:transition-none dark:border-white/20 dark:bg-black/30 dark:hover:bg-black/60 sm:left-4"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/30 text-[var(--hero-fg,var(--text-primary))] backdrop-blur-sm transition hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 motion-reduce:transition-none dark:border-white/20 dark:bg-black/30 dark:hover:bg-black/60 sm:right-4"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <div
        className="absolute bottom-0 left-0 w-full h-24 sm:h-40 pointer-events-none z-20"
        style={{ background: "linear-gradient(to top, var(--bg-base), transparent)" }}
      />
    </section>
  )
}
