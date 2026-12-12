import { clx } from "@medusajs/ui"

import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"

export default function ProductPrice({
  product,
  variant,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
}) {
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const requiresExplicitVariant = (product.variants?.length ?? 0) > 1
  if (requiresExplicitVariant && !variant) {
    return (
      <div className="flex flex-col text-ui-fg-base">
        {cheapestPrice ? (
          <span className="text-xl-semi" data-testid="product-price-prompt">
            From {cheapestPrice.calculated_price}
          </span>
        ) : (
          <span className="text-base-regular text-ui-fg-subtle" data-testid="product-price-prompt">
            Price currently unavailable
          </span>
        )}
        <span className="mt-1 text-sm text-ui-fg-subtle">
          Choose your options to see the exact price.
        </span>
      </div>
    )
  }

  const selectedPrice = variant ? variantPrice : cheapestPrice
  const showFrom = !variant && (product.variants?.length ?? 0) > 1

  if (!selectedPrice) {
    return (
      <span className="text-sm text-ui-fg-subtle" data-testid="product-price-unavailable">
        Price currently unavailable
      </span>
    )
  }

  return (
    <div className="flex flex-col text-ui-fg-base">
      <span
        className={clx("text-xl-semi", {
          "text-ui-fg-interactive": selectedPrice.price_type === "sale",
        })}
      >
        {showFrom && "From "}
        <span
          data-testid="product-price"
          data-value={selectedPrice.calculated_price_number}
        >
          {selectedPrice.calculated_price}
        </span>
      </span>
      {selectedPrice.price_type === "sale" && (
        <>
          <p>
            <span className="text-ui-fg-subtle">Original: </span>
            <span
              className="line-through"
              data-testid="original-product-price"
              data-value={selectedPrice.original_price_number}
            >
              {selectedPrice.original_price}
            </span>
          </p>
          <span className="text-ui-fg-interactive">
            -{selectedPrice.percentage_diff}%
          </span>
        </>
      )}
    </div>
  )
}
