import { Suspense } from "react"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { retrieveCustomer } from "@lib/data/customer"
import { listRegions } from "@lib/data/regions"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton, {
  fetchCartWithItems,
} from "@modules/layout/components/cart-button"
import AccountLink from "@modules/layout/components/account-link"
import MobileNavDrawer from "@modules/layout/components/mobile-nav-drawer"
import Logo from "@modules/layout/components/logo"
import NavCategories from "./NavCategories"
import NavSearch from "./NavSearch"
import MobileBottomNav from "./MobileBottomNav"
import ScrollAwareHeader from "./ScrollAwareHeader"
import SeasonLights from "themes/components/SeasonLights"
import { MessageSquare, Package, ShoppingBag } from "lucide-react"

export default async function Nav() {
  const [categories, collectionResult, customer, regions, cart] =
    await Promise.all([
      listCategories().catch(() => []),
      listCollections({ limit: 12 }).catch(() => ({
        collections: [],
        count: 0,
      })),
      retrieveCustomer().catch(() => null),
      listRegions().catch(() => []),
      fetchCartWithItems().catch(() => null),
    ])
  const collections = collectionResult.collections ?? []
  const customerName =
    [customer?.first_name, customer?.last_name].filter(Boolean).join(" ") ||
    customer?.email
  const cartCount =
    cart?.items?.reduce((total, item) => total + item.quantity, 0) ?? 0

  return (
    <>
      <ScrollAwareHeader>
        <div className="sticky top-0 inset-x-0 z-50">
          <header
            className="relative w-full border-b backdrop-blur-md transition-colors duration-200"
            style={{
              background: "var(--nav-bg)",
              borderColor: "var(--nav-border)",
            }}
          >
            <div className="content-container grid h-16 w-full grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-x-2 py-2 small:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] small:gap-x-5">
              <div className="flex min-w-0 items-center">
                <div className="small:hidden">
                  <MobileNavDrawer
                    categories={categories}
                    collections={collections}
                    customer={customer}
                    regions={regions}
                  />
                </div>
                <div className="hidden w-full max-w-2xl small:block">
                  <NavSearch categories={categories} />
                </div>
              </div>

              <LocalizedClientLink
                href="/"
                className="justify-self-center rounded-md transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                data-testid="nav-store-link"
                aria-label="SYA Store Home"
              >
                <Logo />
              </LocalizedClientLink>

              <div className="flex min-w-0 items-center justify-end gap-x-1 sm:gap-x-3">
                <div className="hidden items-center small:flex">
                  <AccountLink
                    customer={customer}
                    customerName={customerName}
                  />
                </div>
                <LocalizedClientLink
                  href="/account/orders"
                  className="hidden min-h-11 items-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)] lg:flex"
                  aria-label="Orders and order tracking"
                >
                  <Package
                    className="h-4 w-4 text-[var(--brand-accent,#fbbf24)]"
                    aria-hidden="true"
                  />
                  <span>Orders / Track</span>
                </LocalizedClientLink>
                <div className="hidden small:block">
                  <Suspense
                    fallback={
                      <LocalizedClientLink
                        className="flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                        href="/cart"
                        data-testid="nav-cart-link"
                        aria-label={`Shopping Cart, ${cartCount} items`}
                      >
                        <ShoppingBag
                          className="h-4 w-4 text-[var(--brand-accent,#fbbf24)]"
                          aria-hidden="true"
                        />
                        Cart ({cartCount})
                      </LocalizedClientLink>
                    }
                  >
                    <CartButton cart={cart} />
                  </Suspense>
                </div>
              </div>
            </div>

            <div className="hidden border-t border-[var(--nav-border)] small:block">
              <nav
                className="content-container flex h-11 items-center gap-2 overflow-x-auto"
                aria-label="Shop navigation"
              >
                <MobileNavDrawer
                  placement="desktop"
                  categories={categories}
                  collections={collections}
                  customer={customer}
                  regions={regions}
                />
                <LocalizedClientLink
                  href="/store"
                  className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                >
                  Shop all
                </LocalizedClientLink>
                <LocalizedClientLink
                  href="/deals"
                  className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                >
                  Deals
                </LocalizedClientLink>
                <LocalizedClientLink
                  href="/new-arrivals"
                  className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                >
                  New arrivals
                </LocalizedClientLink>
                <NavCategories categories={categories} />
                <LocalizedClientLink
                  href="/customer-care"
                  className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
                  aria-label="Customer care and support"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Customer care
                </LocalizedClientLink>
              </nav>
            </div>
          </header>
          <SeasonLights />
        </div>
      </ScrollAwareHeader>
      <MobileBottomNav cartCount={cartCount} categories={categories} />
    </>
  )
}
