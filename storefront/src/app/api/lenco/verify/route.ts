import { NextResponse } from "next/server"
import { sdk } from "@lib/config"

function getLencoBaseUrl(secretKey?: string, isLocalRequest = false): string {
  const sandboxBaseUrl = "https://sandbox.lenco.co/access/v2"

  if (process.env.NODE_ENV !== "production" || isLocalRequest) {
    const configuredUrl = process.env.LENCO_BASE_URL?.replace(/\/+$/, "")
    if (configuredUrl && !/sandbox/i.test(configuredUrl)) {
      throw new Error("Local Lenco verification only supports the sandbox API")
    }
    return configuredUrl || sandboxBaseUrl
  }

  if (process.env.LENCO_BASE_URL) {
    let url = process.env.LENCO_BASE_URL.replace(/\/+$/, "")
    if (!url.includes("/access/v2")) {
      url = `${url}/access/v2`
    }
    return url
  }
  const key =
    secretKey ||
    process.env.LENCO_SECRET_KEY ||
    process.env.NEXT_PUBLIC_LENCO_KEY ||
    process.env.NEXT_PUBLIC_LENCO_PUBLIC_KEY ||
    ""
  const environment = (
    process.env.LENCO_ENV ||
    process.env.NEXT_PUBLIC_LENCO_ENV ||
    ""
  ).trim().toLowerCase()
  const isSandbox = environment
    ? !["live", "production", "prod"].includes(environment)
    : !key || /test|sandbox/i.test(key)
  return isSandbox
    ? "https://sandbox.lenco.co/access/v2"
    : "https://api.lenco.co/access/v2"
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const reference =
    searchParams.get("reference") ||
    searchParams.get("transaction_id") ||
    searchParams.get("id")
  const cartId = searchParams.get("cart_id")

  if (!reference || reference === "undefined" || reference === "null") {
    return NextResponse.json(
      { success: false, error: "Missing or invalid reference parameter" },
      { status: 400 }
    )
  }

  if (
    !cartId ||
    !/^cart_[a-zA-Z0-9]+$/.test(cartId) ||
    !new RegExp(`^ref-${cartId}-\\d+$`).test(reference)
  ) {
    return NextResponse.json(
      { success: false, error: "Payment reference does not match a valid cart" },
      { status: 400 }
    )
  }

  const secretKey =
    process.env.LENCO_SECRET_KEY ||
    process.env.LENCO_API_KEY ||
    process.env.LENCO_KEY

  if (!secretKey) {
    console.error("[Lenco Verify] LENCO_SECRET_KEY is not configured in environment variables.")
    return NextResponse.json(
      {
        success: false,
        error: "LENCO_SECRET_KEY is missing on server",
      },
      { status: 500 }
    )
  }

  try {
    const hostname = new URL(request.url).hostname
    const isLocalRequest =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1"
    const baseUrl = getLencoBaseUrl(secretKey, isLocalRequest)
    const cartResponse = await sdk.store.cart.retrieve(cartId)
    const cart = cartResponse.cart
    const response = await fetch(
      `${baseUrl}/collections/status/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
          "User-Agent": "SYA-Storefront/2.0.0",
        },
        cache: "no-store",
      }
    )

    const data = await response.json()
    console.info("[Lenco Verify] Transaction status response:", response.status)

    const txData = data?.data || data
    const txStatus = (txData?.status || data?.status || "").toString().toLowerCase()
    const hasMatchingReference = txData?.reference === reference

    const isSuccessful =
      response.ok &&
      hasMatchingReference &&
      (data.status === true || data.status === "successful") &&
      (txStatus === "successful" ||
        txStatus === "settled" ||
        txStatus === "completed" ||
        txStatus === "true")

    if (isSuccessful) {
      const expectedCurrency = String(cart.currency_code || "").toUpperCase()
      const actualCurrency = String(txData?.currency || "").toUpperCase()
      const normalizedExpectedCurrency =
        expectedCurrency === "ZMK" ? "ZMW" : expectedCurrency
      const amountInMinorUnits = (value: unknown) => {
        const amount = Number(value)
        return Number.isFinite(amount) ? Math.round(amount * 100) : null
      }

      if (
        normalizedExpectedCurrency !== actualCurrency ||
        amountInMinorUnits(cart.total) === null ||
        amountInMinorUnits(cart.total) !== amountInMinorUnits(txData?.amount)
      ) {
        return NextResponse.json(
          {
            success: false,
            status: "mismatch",
            message: "The verified payment amount or currency does not match this cart.",
          },
          { status: 409 }
        )
      }

      return NextResponse.json({
        success: true,
        status: "successful",
        reference,
        transactionId: txData?.id,
        amount: txData?.amount,
        currency: txData?.currency,
      })
    }

    const message = (data?.message || "").toString()
    const isIpWhitelistError = message.toLowerCase().includes("ip address is not whitelisted") || message.toLowerCase().includes("whitelist")

    if (isIpWhitelistError) {
      console.warn(
        `[Lenco Verify] Lenco rejected API call because the server IP is not whitelisted. Please disable IP whitelisting or add your server IP in Lenco Dashboard -> Settings -> API & Webhooks.`
      )
    }

    return NextResponse.json(
      {
        success: false,
        referenceMismatch: !hasMatchingReference,
        isIpWhitelistError,
        status: txStatus || "unverified",
        message: message || "Transaction status is not successful",
      },
      { status: response.status >= 400 ? response.status : 400 }
    )
  } catch (error) {
    console.error("[Lenco Verify] Fetch error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Verification failed",
        details:
          process.env.NODE_ENV === "development"
            ? String(error)
            : undefined,
      },
      { status: 500 }
    )
  }
}
