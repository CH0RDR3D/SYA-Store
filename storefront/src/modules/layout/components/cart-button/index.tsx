import CartDropdown from "../cart-dropdown"
import { enrichLineItems, retrieveCart } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"

export const fetchCartWithItems = async () => {
  const cart = await retrieveCart()

  if (!cart) {
    return null
  }

  if (cart?.items?.length) {
    const enrichedItems = await enrichLineItems(cart.items, cart.region_id!)
    cart.items = enrichedItems as HttpTypes.StoreCartLineItem[]
  }

  return cart
}

export default async function CartButton({
  cart,
}: {
  cart?: HttpTypes.StoreCart | null
}) {
  const resolvedCart = cart === undefined ? await fetchCartWithItems() : cart

  return <CartDropdown cart={resolvedCart} />
}
