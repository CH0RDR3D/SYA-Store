export const CART_ADDED_EVENT = "sya:cart-added"

export function dispatchCartAdded(title: string) {
  window.dispatchEvent(
    new CustomEvent(CART_ADDED_EVENT, {
      detail: { title },
    })
  )
}
