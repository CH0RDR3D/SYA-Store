"use client"

import { Table, Text, clx } from "@medusajs/ui"

import { updateLineItem } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode?: string
}

const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const activeCurrencyCode = currencyCode || (item.variant as any)?.prices?.[0]?.currency_code || "zmw"
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [quantityDraft, setQuantityDraft] = useState(String(item.quantity))
  const router = useRouter()

  const product = item.product || item.variant?.product
  const { handle } = product ?? {}

  useEffect(() => {
    setQuantityDraft(String(item.quantity))
  }, [item.quantity])

  const changeQuantity = async () => {
    const quantity = Number(quantityDraft)
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      setQuantityDraft(String(item.quantity))
      setError("Enter a whole quantity of at least 1")
      return
    }

    if (quantity === item.quantity) {
      return
    }

    if (updating) {
      return
    }

    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
      variantId: item.variant_id,
      productId: item.product_id,
    })
      .then(() => {
        router.refresh()
      })
      .catch((err) => {
        setQuantityDraft(String(item.quantity))
        setError(err?.message || "Failed to update item quantity")
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  return (
    <Table.Row className="w-full" data-testid="product-row">
      <Table.Cell className="!pl-0 p-4 w-24">
        <LocalizedClientLink
          href={`/products/${handle}`}
          className={clx("flex", {
            "w-16": type === "preview",
            "small:w-24 w-12": type === "full",
          })}
        >
          <Thumbnail
            thumbnail={product?.thumbnail}
            images={product?.images}
            size="square"
          />
        </LocalizedClientLink>
      </Table.Cell>

      <Table.Cell className="text-left">
        <Text
          className="txt-medium-plus text-ui-fg-base break-words"
          data-testid="product-title"
        >
          {item.product_title}
        </Text>
        <LineItemOptions variant={item.variant} data-testid="product-variant" />
      </Table.Cell>

      {type === "full" && (
        <Table.Cell>
          <div className="flex gap-2 items-center">
            <DeleteButton
              id={item.id}
              variantId={item.variant_id}
              productId={item.product_id}
              data-testid="product-delete-button"
            />
            <input
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={quantityDraft}
              onChange={(event) => setQuantityDraft(event.target.value)}
              onBlur={() => void changeQuantity()}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  event.currentTarget.blur()
                }
              }}
              disabled={updating}
              aria-label={`Quantity for ${item.product_title}`}
              className="h-10 w-20 rounded-md border border-[var(--surface-border)] bg-[var(--surface-card)] px-2 text-center text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-60"
              data-testid="product-select-button"
            />
            {updating && <Spinner />}
          </div>
          <ErrorMessage error={error} data-testid="product-error-message" />
        </Table.Cell>
      )}

      {type === "full" && (
        <Table.Cell className="hidden small:table-cell">
          <LineItemUnitPrice item={item} style="tight" currencyCode={activeCurrencyCode} />
        </Table.Cell>
      )}

      <Table.Cell className="!pr-0">
        <span
          className={clx("!pr-0", {
            "flex flex-col items-end h-full justify-center": type === "preview",
          })}
        >
          {type === "preview" && (
            <span className="flex gap-x-1 ">
              <Text className="text-ui-fg-muted">{item.quantity}x </Text>
              <LineItemUnitPrice item={item} style="tight" currencyCode={activeCurrencyCode} />
            </span>
          )}
          <LineItemPrice item={item} style="tight" currencyCode={activeCurrencyCode} />
        </span>
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
