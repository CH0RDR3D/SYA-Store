"use client"

import { Button } from "@medusajs/ui"
import { isEqual } from "lodash"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import { useIntersection } from "@lib/hooks/use-in-view"
import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"

import MobileActions from "./mobile-actions"
import ProductPrice from "../product-price"
import { addToCart } from "@lib/data/cart"
import { trackAddToCart } from "@lib/analytics"
import { dispatchCartAdded } from "@lib/events/cart-added"
import { HttpTypes } from "@medusajs/types"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (variantOptions: any) => {
  return variantOptions?.reduce((acc: Record<string, string | undefined>, varopt: any) => {
    if (varopt.option && varopt.value !== null && varopt.value !== undefined) {
      acc[varopt.option.title] = varopt.value
    }
    return acc
  }, {})
}

export default function ProductActions({
  product,
  region,
  disabled,
}: ProductActionsProps) {
  const [options, setOptions] = useState<Record<string, string | undefined>>({})
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [addError, setAddError] = useState("")
  const countryCode = useParams().countryCode as string
  const router = useRouter()

  // If there is only 1 variant, preselect the options
  useEffect(() => {
    if (product.variants?.length === 1) {
      const variantOptions = optionsAsKeymap(product.variants[0].options)
      setOptions(variantOptions ?? {})
    }
  }, [product.variants])

  // Track client-side click counts for trending products curation
  useEffect(() => {
    if (product?.id) {
      try {
        const storedClicks = localStorage.getItem("shadystore-product-clicks")
        const clicks = storedClicks ? JSON.parse(storedClicks) : {}
        clicks[product.id] = (clicks[product.id] || 0) + 1
        localStorage.setItem("shadystore-product-clicks", JSON.stringify(clicks))
      } catch (e) {
        console.error("Failed to track product click", e)
      }
    }
  }, [product?.id])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (title: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [title]: value,
    }))
  }

  // check if the selected variant is in stock
  const inStock = useMemo(() => {
    // If we don't manage inventory, we can always add to cart
    if (selectedVariant && !selectedVariant.manage_inventory) {
      return true
    }

    // If we allow back orders on the variant, we can add to cart
    if (selectedVariant?.allow_backorder) {
      return true
    }

    // If there is inventory available, we can add to cart
    if (
      selectedVariant?.manage_inventory &&
      (selectedVariant?.inventory_quantity || 0) > 0
    ) {
      return true
    }

    // Otherwise, we can't add to cart
    return false
  }, [selectedVariant])

  const maxQuantity = useMemo(() => {
    if (!selectedVariant) {
      return 10
    }

    if (!selectedVariant.manage_inventory || selectedVariant.allow_backorder) {
      return 10
    }

    return Math.max(1, Math.min(selectedVariant.inventory_quantity || 1, 10))
  }, [selectedVariant])

  useEffect(() => {
    setQuantity((current) => Math.min(current, maxQuantity))
  }, [maxQuantity])

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id || !inStock) return

    setAddError("")
    setIsAdding(true)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity,
        countryCode,
      })

      dispatchCartAdded(product.title ?? "Product")
      try {
        trackAddToCart({
          id: product.id,
          title: product.title || "",
          category: product.categories?.[0]?.name,
          price: selectedVariant.calculated_price?.calculated_amount ?? 0,
          quantity,
          currency: region.currency_code?.toUpperCase() || "ZMW",
        })
      } catch (analyticsError) {
        console.error("Failed to track add-to-cart event", analyticsError)
      }

      router.refresh()
    } catch (error) {
      console.error("Failed to add item to cart", error)
      setAddError("Could not add this item. Please try again.")
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-y-2" ref={actionsRef}>
        <div>
          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col gap-y-4">
              {(product.options || []).map((option) => {
                return (
                  <div key={option.id}>
                    <OptionSelect
                      option={option}
                      current={options[option.title ?? ""]}
                      updateOption={setOptionValue}
                      title={option.title ?? ""}
                      data-testid="product-options"
                      disabled={!!disabled || isAdding}
                    />
                  </div>
                )
              })}
              <Divider />
            </div>
          )}
        </div>

        <ProductPrice product={product} variant={selectedVariant} />

        {!selectedVariant && (product.variants?.length ?? 0) > 1 && (
          <p
            className="text-sm text-ui-fg-subtle"
            id="product-option-prompt"
            role="status"
          >
            Choose one value for each required option before adding this item.
          </p>
        )}

        <div className="flex items-center gap-3">
          <label
            htmlFor="product-quantity"
            className="text-small-regular text-ui-fg-subtle"
          >
            Quantity
          </label>
          <select
            id="product-quantity"
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
            disabled={!!disabled || isAdding || !selectedVariant || !inStock}
            className="h-10 min-w-20 rounded-md border border-ui-border-base bg-transparent px-3 text-ui-fg-base"
            data-testid="product-quantity-select"
          >
            {Array.from({ length: maxQuantity }, (_, index) => index + 1).map(
              (value) => (
                <option value={value} key={value}>
                  {value}
                </option>
              )
            )}
          </select>
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={!inStock || !selectedVariant || !!disabled || isAdding}
          variant="primary"
          className="w-full h-11 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
          isLoading={isAdding}
          aria-describedby={
            !selectedVariant && (product.variants?.length ?? 0) > 1
              ? "product-option-prompt"
              : undefined
          }
          data-testid="add-product-button"
        >
          {!selectedVariant
            ? "Choose options above"
            : !inStock
            ? "Out of stock"
            : "Add to cart"}
        </Button>
        {addError && (
          <p className="text-sm text-ui-fg-error" role="alert">
            {addError}
          </p>
        )}
        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding}
        />
      </div>
    </>
  )
}
