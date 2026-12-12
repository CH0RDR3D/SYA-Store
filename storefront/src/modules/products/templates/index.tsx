import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { notFound } from "next/navigation"
import ProductActionsWrapper from "./product-actions-wrapper"
import ProductAnalyticsTracker from "@modules/products/components/product-analytics-tracker"
import { HttpTypes } from "@medusajs/types"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const pricedVariants = (product.variants ?? []).flatMap((variant) => {
    const price = variant.calculated_price?.calculated_amount
    return typeof price === "number" && Number.isFinite(price)
      ? [{ variant, price }]
      : []
  })
  const prices = pricedVariants.map(({ price }) => price)
  const stockStates = (product.variants ?? []).map((variant) => {
    if (!variant.manage_inventory || variant.allow_backorder) return "InStock"
    if (typeof variant.inventory_quantity === "number") {
      return variant.inventory_quantity > 0 ? "InStock" : "OutOfStock"
    }
    return undefined
  })
  const availability = stockStates.includes("InStock")
    ? "https://schema.org/InStock"
    : stockStates.length > 0 && stockStates.every((state) => state === "OutOfStock")
    ? "https://schema.org/OutOfStock"
    : undefined
  const productUrl = new URL(
    `/${countryCode}/products/${product.handle}`,
    process.env.NEXT_PUBLIC_BASE_URL || "https://syastore.com"
  ).toString()
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || undefined,
    image: [
      product.thumbnail,
      ...(product.images ?? []).map((image) => image.url),
    ].filter((image): image is string => Boolean(image)),
    sku: pricedVariants.length === 1 ? pricedVariants[0].variant.sku : undefined,
    brand:
      typeof product.metadata?.brand === "string"
        ? { "@type": "Brand", name: product.metadata.brand }
        : undefined,
    url: productUrl,
    offers:
      prices.length > 0
        ? {
            "@type": "AggregateOffer",
            priceCurrency: region.currency_code.toUpperCase(),
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: prices.length,
            availability,
          }
        : undefined,
  }
  const productSchemaJson = JSON.stringify(productSchema).replace(/</g, "\\u003c")

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: productSchemaJson }}
      />
      <ProductAnalyticsTracker product={product} currencyCode={region.currency_code} />
      <div className="content-container pt-6 pb-2">
        <LocalizedClientLink
          href="/store"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-amber-500 transition-colors duration-150"
          data-testid="shop-more-link"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Shop More Products</span>
        </LocalizedClientLink>
      </div>

      <div
        className="content-container grid grid-cols-1 items-start gap-x-12 gap-y-8 py-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(360px,0.8fr)] lg:gap-y-10"
        data-testid="product-container"
      >
        <div className="min-w-0">
          <ImageGallery
            images={product?.images || []}
            thumbnail={product?.thumbnail}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-y-6 lg:sticky lg:top-24">
          <div className="flex flex-col gap-y-4">
            <ProductInfo product={product} />
          </div>

          <ProductOnboardingCta />

          <Suspense
            fallback={
              <ProductActions
                disabled={true}
                product={product}
                region={region}
              />
            }
          >
            <ProductActionsWrapper id={product.id} region={region} />
          </Suspense>

          <section
            aria-labelledby="product-delivery-heading"
            className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4"
          >
            <h2
              id="product-delivery-heading"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Delivery and returns
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Delivery and pickup options are shown at checkout.
            </p>
            <LocalizedClientLink
              href="/returns"
              className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent,#f59e0b)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
            >
              Read returns information
            </LocalizedClientLink>
          </section>

          <a
            href={`https://wa.me/260976666611?text=${encodeURIComponent(
              `Hi, I have a question about ${product.title}: ${productUrl}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-4 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-accent,#fbbf24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
          >
            Ask about this product on WhatsApp
          </a>

          <ProductTabs product={product} />
        </div>
      </div>
      <div
        className="content-container my-16 small:my-32"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
