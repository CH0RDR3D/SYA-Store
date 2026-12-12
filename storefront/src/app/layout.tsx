import { getBaseURL } from "@lib/util/env"
import { connection } from "next/server"
import { Metadata } from "next"
import "styles/globals.css"
import AuthProvider from "@modules/common/components/auth-provider"
import ThemeProvider from "@modules/layout/components/theme-provider"
import AnalyticsProvider from "@modules/common/components/analytics-provider"
import CookieConsentBanner from "@modules/common/components/cookie-consent"
import GoogleOneTap from "@modules/account/components/google-one-tap"
import CartCelebration from "themes/components/CartCelebration"
import SeasonMotionSettings from "themes/components/SeasonMotionSettings"
import { resolveTheme } from "themes"
import { SeasonProvider } from "themes/season-context"
import type { ResolvedTheme } from "themes/types"

const BASE_URL = getBaseURL()
const GTM_ID = "GTM-TN8JTCBP"

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "SYA Store — Lusaka's Premier Online Shopping Destination",
    template: "%s | SYA Store",
  },
  description:
    "SYA Store is Lusaka's premier online shopping destination. Shop electronics, fashion, beauty, solar products, home essentials and more. Delivery or pickup options are shown at checkout.",
  keywords: [
    "SYA Store",
    "online shopping Zambia",
    "Lusaka online store",
    "electronics Lusaka",
    "fashion Zambia",
    "solar products Zambia",
    "beauty products Lusaka",
    "home appliances Zambia",
  ],
  authors: [{ name: "SYA Online Trading", url: BASE_URL }],
  creator: "SYA Online Trading",
  publisher: "SYA Online Trading",
  openGraph: {
    type: "website",
    locale: "en_ZM",
    url: BASE_URL,
    siteName: "SYA Store",
    title: "SYA Store — Lusaka's Premier Online Shopping Destination",
    description:
      "Shop electronics, fashion, beauty, solar products, home essentials and more. Delivery or pickup options are shown at checkout.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SYA Store — Lusaka's Premier Online Shopping Destination",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SYA Store — Lusaka's Premier Online Shopping Destination",
    description:
      "Shop electronics, fashion, beauty, solar products and more. Delivery or pickup options are shown at checkout.",
    images: ["/og-image.png"],
    creator: "@syastore",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

type ThemeStyle = React.CSSProperties & Record<`--${string}`, string>

function getThemeStyle(theme: ResolvedTheme): ThemeStyle {
  return {
    "--theme-accent": theme.tokens.accent,
    "--theme-accent-hover": theme.tokens.accentHover,
    "--theme-app-bg": theme.tokens.appBg,
    "--theme-app-bg-dark": theme.tokens.appBgDark,
    "--theme-app-fg": theme.tokens.appFg,
    "--theme-app-fg-dark": theme.tokens.appFgDark,
    "--theme-surface": theme.tokens.surface,
    "--theme-surface-dark": theme.tokens.surfaceDark,
    "--theme-surface-card": theme.tokens.surfaceCard,
    "--theme-surface-card-dark": theme.tokens.surfaceCardDark,
    "--theme-surface-border": theme.tokens.surfaceBorder,
    "--theme-surface-border-dark": theme.tokens.surfaceBorderDark,
    "--theme-nav-bg": theme.tokens.navBg,
    "--theme-nav-bg-dark": theme.tokens.navBgDark,
    "--theme-nav-border": theme.tokens.navBorder,
    "--theme-nav-border-dark": theme.tokens.navBorderDark,
    "--theme-badge-bg": theme.tokens.badgeBg,
    "--theme-hero-overlay": theme.tokens.heroOverlay,
    "--theme-hero-text": theme.tokens.heroText,
    "--theme-hero-text-muted": theme.tokens.heroTextMuted,
    "--theme-hero-border": theme.tokens.heroBorder,
    "--theme-green": theme.tokens.green,
    "--theme-green-deep": theme.tokens.greenDeep,
    "--theme-gold": theme.tokens.gold,
    "--theme-red": theme.tokens.red,
  }
}

const themeInitScript = `(() => {
  try {
    const key = "shadystore-theme";
    const saved = localStorage.getItem(key);
    const pref = saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const mode = pref === "system" ? system : pref;
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(mode);
    document.documentElement.setAttribute("data-mode", mode);
  } catch {}
})();`

export default async function RootLayout(props: { children: React.ReactNode }) {
  await connection()
  const resolution = resolveTheme({
    killSwitch: process.env.SEASON_OVERRIDE === "none",
    previewDate: process.env.SEASON_PREVIEW_DATE,
  })
  if (resolution.error) {
    console.error(`[theme] ${resolution.error}`)
  }
  const theme = resolution.theme

  return (
    <html
      lang="en"
      data-theme={theme.active ? theme.id : undefined}
      style={theme.active ? getThemeStyle(theme) : undefined}
      suppressHydrationWarning
    >
      <head>
        {theme.active && (
          <link rel="stylesheet" href={`/themes/${theme.id}.css`} />
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});`,
          }}
        />
        <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
        {/* Theme init — must run before first paint to avoid flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Google Identity Services (One Tap) */}
        <script async defer src="https://accounts.google.com/gsi/client" />
      </head>
      <body className="min-h-screen bg-[var(--app-bg)] text-[var(--app-fg)] transition-colors duration-300">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <AuthProvider>
          <ThemeProvider>
            <AnalyticsProvider>
              <SeasonProvider value={theme}>
                <main className="relative">{props.children}</main>
                <CartCelebration />
                <SeasonMotionSettings />
              </SeasonProvider>
              <GoogleOneTap />
              <CookieConsentBanner />
            </AnalyticsProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  )
}