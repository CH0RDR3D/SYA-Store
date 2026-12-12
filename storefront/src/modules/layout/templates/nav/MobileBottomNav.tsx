"use client"

import { Home, LayoutGrid, ShoppingBag, UserRound } from "lucide-react"
import { useParams, usePathname } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MobileSearchToggle from "./MobileSearchToggle"
import { useEffect } from "react"

type MobileBottomNavProps = {
  cartCount: number
  categories: HttpTypes.StoreProductCategory[]
}

export default function MobileBottomNav({
  cartCount,
  categories,
}: MobileBottomNavProps) {
  const pathname = usePathname()
  const params = useParams<{ countryCode?: string }>()
  const countryCode =
    params?.countryCode || process.env.NEXT_PUBLIC_DEFAULT_REGION || "zm"

  useEffect(() => {
    document.body.classList.add("has-mobile-bottom-nav")
    return () => document.body.classList.remove("has-mobile-bottom-nav")
  }, [])

  const links = [
    { href: "/", label: "Home", icon: Home, active: pathname === `/${countryCode}` || pathname === `/${countryCode}/` || pathname === "/" },
    { href: "/categories", label: "Categories", icon: LayoutGrid, active: pathname?.includes("/categories") },
    { href: "/cart", label: "Cart", icon: ShoppingBag, active: pathname?.includes("/cart") },
    { href: "/account", label: "Account", icon: UserRound, active: pathname?.includes("/account") },
  ]

  return (
    <nav
      aria-label="Mobile navigation"
      className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-[70] grid grid-cols-5 border-t border-[var(--nav-border)] bg-[var(--nav-bg)] px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgb(0_0_0/0.08)] backdrop-blur-md small:hidden"
    >
      {links.slice(0, 2).map(({ href, label, icon: Icon, active }) => (
        <LocalizedClientLink
          key={href}
          href={href}
          aria-label={label}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent,#fbbf24)] ${
            active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          {label}
        </LocalizedClientLink>
      ))}

      <MobileSearchToggle categories={categories} />

      {links.slice(2).map(({ href, label, icon: Icon, active }) => (
        <LocalizedClientLink
          key={href}
          href={href}
          aria-label={label === "Cart" ? `Cart, ${cartCount} items` : label}
          aria-current={active ? "page" : undefined}
          className={`relative flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent,#fbbf24)] ${
            active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          {label}
          {label === "Cart" && cartCount > 0 && (
            <span className="absolute right-2 top-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand-accent,#fbbf24)] px-1 text-[9px] font-bold text-[var(--brand-accent-fg,#111827)]">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </LocalizedClientLink>
      ))}
    </nav>
  )
}
