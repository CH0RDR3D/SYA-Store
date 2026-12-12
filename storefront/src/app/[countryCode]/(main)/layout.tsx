import { Metadata } from "next"

import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"
import SeasonBanner from "themes/components/SeasonBanner"
import { getBaseURL } from "@lib/util/env"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default async function PageLayout(props: { children: React.ReactNode }) {
  return (
    <>
      <SeasonBanner />
      <Nav />
      {props.children}
      <Footer />
    </>
  )
}
