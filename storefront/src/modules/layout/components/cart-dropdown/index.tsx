"use client"

import { Popover, Transition } from "@headlessui/react"
import { Button } from "@medusajs/ui"
import { usePathname } from "next/navigation"
import { Fragment, useCallback, useEffect, useRef, useState } from "react"

import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

const CartDropdown = ({
  cart: cartState,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  const activeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)

  const clearActiveTimer = useCallback(() => {
    if (activeTimer.current !== null) {
      clearTimeout(activeTimer.current)
      activeTimer.current = null
    }
  }, [])

  const close = useCallback(() => {
    clearActiveTimer()
    setCartDropdownOpen(false)
  }, [clearActiveTimer])

  const totalItems =
    cartState?.items?.reduce((acc, item) => {
      return acc + item.quantity
    }, 0) || 0

  const subtotal = cartState?.subtotal ?? 0
  const previousTotalItems = useRef(totalItems)

  const timedOpen = useCallback(() => {
    clearActiveTimer()
    setCartDropdownOpen(true)
    activeTimer.current = setTimeout(() => {
      activeTimer.current = null
      setCartDropdownOpen(false)
    }, 5000)
  }, [clearActiveTimer])

  const openAndCancel = useCallback(() => {
    clearActiveTimer()
    setCartDropdownOpen(true)
  }, [clearActiveTimer])

  useEffect(() => {
    return clearActiveTimer
  }, [clearActiveTimer])

  const pathname = usePathname()

  // open cart dropdown when modifying the cart items, but only if we're not on the cart page
  useEffect(() => {
    if (previousTotalItems.current !== totalItems && !pathname.includes("/cart")) {
      timedOpen()
    }
    previousTotalItems.current = totalItems
  }, [pathname, timedOpen, totalItems])

  return (
    <div
      className="relative z-50 h-full"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
    >
      <Popover className="relative h-full">
        <Popover.Button
          as={LocalizedClientLink}
          className="inline-flex min-h-11 items-center rounded-md px-2 py-1 text-[var(--accent,#f59e0b)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent,#fbbf24)]"
          href="/cart"
          data-testid="nav-cart-link"
          aria-label={`Shopping cart, ${totalItems} items`}
        >
          Cart ({totalItems})
        </Popover.Button>
        <Transition
          show={cartDropdownOpen}
          as={Fragment}
          enter="transition ease-out duration-200"
          enterFrom="opacity-0 translate-y-1"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-1"
        >
          <Popover.Panel
            static
            className="hidden small:block absolute top-[calc(100%+1px)] right-0 z-[110] w-[420px] max-w-[calc(100vw-1rem)] border-x border-b border-[var(--surface-border)] bg-[var(--surface-card)] text-ui-fg-base shadow-xl"
            data-testid="nav-cart-dropdown"
          >
            <div className="p-4 flex items-center justify-center">
              <h3 className="text-large-semi">Cart</h3>
            </div>
            {cartState && cartState.items?.length ? (
              <>
                <div className="grid max-h-[402px] grid-cols-1 gap-y-4 overflow-y-auto px-3 py-1 no-scrollbar">
                  {[...cartState.items]
                    .sort((a, b) => {
                      return (a.created_at ?? "") > (b.created_at ?? "")
                        ? -1
                        : 1
                    })
                    .map((item) => {
                      const product = item.product || item.variant?.product

                      return (
                        <div
                          className="grid grid-cols-[96px_minmax(0,1fr)] items-start gap-x-3"
                          key={item.id}
                          data-testid="cart-item"
                        >
                          <LocalizedClientLink
                            href={`/products/${product?.handle}`}
                            className="w-24 shrink-0"
                          >
                            <Thumbnail
                              thumbnail={product?.thumbnail}
                              images={product?.images}
                              size="square"
                            />
                          </LocalizedClientLink>
                          <div className="flex min-w-0 flex-col justify-between">
                            <div className="flex min-w-0 items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <h3 className="line-clamp-2 break-words text-base-regular">
                                  <LocalizedClientLink
                                    href={`/products/${product?.handle}`}
                                    data-testid="product-link"
                                  >
                                    {item.title}
                                  </LocalizedClientLink>
                                </h3>
                                <LineItemOptions
                                  variant={item.variant}
                                  className="whitespace-normal break-words"
                                  data-testid="cart-item-variant"
                                  data-value={item.variant}
                                />
                                <span
                                  className="block text-small-regular"
                                  data-testid="cart-item-quantity"
                                  data-value={item.quantity}
                                >
                                  Quantity: {item.quantity}
                                </span>
                              </div>
                              <div className="shrink-0 whitespace-nowrap text-right">
                                <LineItemPrice item={item} style="tight" currencyCode={cartState?.currency_code ?? "zmw"} />
                              </div>
                            </div>
                            <DeleteButton
                              id={item.id}
                              variantId={item.variant_id}
                              productId={item.product_id}
                              className="mt-1"
                              data-testid="cart-item-remove-button"
                            >
                              Remove
                            </DeleteButton>
                          </div>
                        </div>
                      )
                    })}
                </div>
                <div className="p-4 flex flex-col gap-y-4 text-small-regular">
                  <div className="flex items-center justify-between">
                    <span className="text-ui-fg-base font-semibold">
                      Subtotal{" "}
                      <span className="font-normal">(excl. taxes)</span>
                    </span>
                    <span
                      className="text-large-semi"
                      data-testid="cart-subtotal"
                      data-value={subtotal}
                    >
                      {convertToLocale({
                        amount: subtotal,
                        currency_code: cartState.currency_code,
                      })}
                    </span>
                  </div>
                  <LocalizedClientLink href="/cart" passHref>
                    <Button
                      className="w-full"
                      size="large"
                      data-testid="go-to-cart-button"
                    >
                      Go to cart
                    </Button>
                  </LocalizedClientLink>
                </div>
              </>
            ) : (
              <div>
                <div className="flex py-16 flex-col gap-y-4 items-center justify-center">
                  <div className="bg-gray-900 text-small-regular flex items-center justify-center w-6 h-6 rounded-full text-white">
                    <span>0</span>
                  </div>
                  <span>Your shopping bag is empty.</span>
                  <div>
                    <LocalizedClientLink href="/store">
                      <>
                        <span className="sr-only">Go to all products page</span>
                        <Button onClick={close}>Explore products</Button>
                      </>
                    </LocalizedClientLink>
                  </div>
                </div>
              </div>
            )}
          </Popover.Panel>
        </Transition>
      </Popover>
    </div>
  )
}

export default CartDropdown
