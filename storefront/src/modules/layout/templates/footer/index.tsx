import { getCategoriesList } from "@lib/data/categories"
import { Text } from "@medusajs/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MedusaCTA from "@modules/layout/components/medusa-cta"
import Logo from "@modules/layout/components/logo"
import SeasonFooterGreeting from "themes/components/SeasonFooterGreeting"
import { MapPin, Phone, Mail, Clock, CreditCard, PackageCheck } from "lucide-react"

/**
 * Redesigned, compact footer for SYA Store.
 * Organized into uncluttered columns for Brand, Essential Links, Categories, and Contact.
 */
export default async function Footer() {
  const { product_categories } = await getCategoriesList(0, 4)

  return (
    <footer className="border-t border-[var(--surface-border)] bg-[var(--surface-card)] w-full text-[var(--text-primary)] transition-colors duration-200">
      <div className="content-container mx-auto max-w-7xl px-4 sm:px-6">
        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 gap-8 py-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.2fr_1.2fr] lg:gap-10 lg:py-12">
          
          {/* Brand & Address Column */}
          <div className="space-y-4">
            <LocalizedClientLink
              href="/"
              className="inline-block transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded-md"
            >
              <Logo />
            </LocalizedClientLink>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-sm">
              Elevate everyday life with Zambia’s trusted online store — From home essentials and appliances to furniture, beauty, and health, everything you need in one destination.
            </p>

            <div className="flex items-start gap-2 text-xs text-[var(--text-secondary)] pt-1">
              <MapPin className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
              <span>Plot No. 430B Lamasat Complex 2, Makeni-Bonaventure, Linda Road, Lusaka, Zambia</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Quick Links
            </span>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <LocalizedClientLink
                  href="/about"
                  className="hover:text-amber-500 transition duration-150"
                >
                  About SYA
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/customer-care"
                  className="hover:text-amber-500 transition duration-150"
                >
                  Customer Care &amp; FAQs
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/store"
                  className="hover:text-amber-500 transition duration-150"
                >
                  Store Catalog
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/account"
                  className="hover:text-amber-500 transition duration-150"
                >
                  Account &amp; Orders
                </LocalizedClientLink>
              </li>
            </ul>
          </div>

          {/* Categories & Collections Column */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Featured Categories
            </span>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              {product_categories && product_categories.length > 0 ? (
                product_categories.slice(0, 4).map((c) => (
                  <li key={c.id}>
                    <LocalizedClientLink
                      href={`/categories/${c.handle}`}
                      className="hover:text-amber-500 transition duration-150"
                    >
                      {c.name}
                    </LocalizedClientLink>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <LocalizedClientLink href="/store" className="hover:text-amber-500">
                      Appliances
                    </LocalizedClientLink>
                  </li>
                  <li>
                    <LocalizedClientLink href="/store" className="hover:text-amber-500">
                      Green Energy Solutions
                    </LocalizedClientLink>
                  </li>
                  <li>
                    <LocalizedClientLink href="/store" className="hover:text-amber-500">
                      Home &amp; Office Essentials
                    </LocalizedClientLink>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Customer Support
            </span>
            <div className="space-y-2 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <a href="tel:+260976666611" className="hover:text-amber-500 transition">
                  +260-976-666-611
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <a href="mailto:info@syastore.com" className="hover:text-amber-500 transition">
                  info@syastore.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <a href="mailto:syageneraldealers@outlook.com" className="hover:text-amber-500 transition">
                  syageneraldealers@outlook.com
                </a>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] pt-1">
                <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span>Mon - Sun: 08:00 - 18:00 CAT</span>
              </div>
            </div>
          </div>

        </div>
        {/* <section
          className="mx-auto grid max-w-4xl grid-cols-1 gap-3 border-y border-[var(--surface-border)] py-5 sm:grid-cols-2 sm:gap-5"
          aria-label="Payment and delivery information"
        >
          <div className="flex items-center justify-center gap-3 rounded-xl bg-[var(--app-bg)] px-4 py-4 text-center sm:justify-start sm:text-left">
            <CreditCard className="h-5 w-5 shrink-0 text-[var(--accent,#f59e0b)]" aria-hidden="true" />
            <span className="text-sm font-semibold">Lenco checkout</span>
          </div>
          <div className="flex items-center justify-center gap-3 rounded-xl bg-[var(--app-bg)] px-4 py-4 text-center sm:justify-start sm:text-left">
            <PackageCheck className="h-5 w-5 shrink-0 text-[var(--accent,#f59e0b)]" aria-hidden="true" />
            <span className="text-sm font-semibold">
              Delivery or pickup options shown at checkout
            </span>
          </div>
        </section>

        <SeasonFooterGreeting /> */}

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--surface-border)] py-6 text-center text-xs text-[var(--text-muted)] sm:flex-row sm:text-left">
          <Text className="txt-compact-small">
            © {new Date().getFullYear()} SYA General Dealers LTD - Lusaka. All rights reserved.
          </Text>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-end">
            <LocalizedClientLink href="/about" className="hover:text-[var(--text-primary)] transition">
              About
            </LocalizedClientLink>
            <LocalizedClientLink href="/customer-care" className="hover:text-[var(--text-primary)] transition">
              Customer Care
            </LocalizedClientLink>
            <LocalizedClientLink href="/privacy-policy" className="hover:text-[var(--text-primary)] transition">
              Privacy Policy
            </LocalizedClientLink>
            <LocalizedClientLink href="/terms-of-service" className="hover:text-[var(--text-primary)] transition">
              Terms of Service
            </LocalizedClientLink>
          </div>
        </div>
        <MedusaCTA />
      </div>
    </footer>
  )
}
