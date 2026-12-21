import { NextResponse } from "next/server"
import { sdk } from "@lib/config"

const LENCO_REQUEST_TIMEOUT_MS = 15_000

function redactSensitiveValues(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveValues)
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        /authorization|token|secret|password|api.?key|email|phone|account|customer|name/i.test(
          key
        )
          ? "[REDACTED]"
          : redactSensitiveValues(entry),
      ])
    )
  }

  return value
}

function getRequestHostname(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const hostHeader = forwardedHost || request.headers.get("host")
  if (hostHeader) {
    return hostHeader.split(",")[0].trim().split(":")[0].toLowerCase()
  }
  try {
    return new URL(request.url).hostname.toLowerCase()
  } catch {
    return ""
  }
}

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

  let lencoUrl: string | undefined
  try {
    const hostname = getRequestHostname(request)
    const isLocalRequest =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1"
    const baseUrl = getLencoBaseUrl(secretKey, isLocalRequest)
    const cartResponse = await sdk.store.cart.retrieve(cartId)
    const cart = cartResponse.cart
    lencoUrl = `${baseUrl}/collections/status/${encodeURIComponent(reference)}`
    const controller = new AbortController()
    const timeoutId = setTimeout(
      () => controller.abort(),
      LENCO_REQUEST_TIMEOUT_MS
    )
    let response: Response
    let responseText: string
    try {
      response = await fetch(lencoUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
          "User-Agent": "SYA-Storefront/2.0.0",
        },
        cache: "no-store",
        signal: controller.signal,
      })
      responseText = await response.text()
    } finally {
      clearTimeout(timeoutId)
    }

    let data: any
    try {
      data = JSON.parse(responseText)
    } catch {
      data = { message: "Lenco returned a non-JSON response" }
    }
    console.info("[Lenco Verify] Transaction status response:", {
      url: lencoUrl,
      status: response.status,
      body: redactSensitiveValues(data),
    })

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

    const isPendingStatus =
      response.ok &&
      hasMatchingReference &&
      ["pending", "pay-offline", "initiated", "processing"].includes(txStatus)

    return NextResponse.json(
      {
        success: false,
        pending: isPendingStatus,
        referenceMismatch: !hasMatchingReference,
        isIpWhitelistError,
        status: txStatus || "unverified",
        message:
          message ||
          (isPendingStatus
            ? "Payment is awaiting confirmation."
            : "Transaction status is not successful"),
      },
      { status: isPendingStatus ? 200 : response.status >= 400 ? response.status : 400 }
    )
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError"
    console.error("[Lenco Verify] Request failed:", {
      url: lencoUrl,
      error: error instanceof Error ? error.message : String(error),
    })
    return NextResponse.json(
      {
        success: false,
        error: timedOut
          ? "Lenco status check timed out after 15 seconds. Check the payment status before retrying."
          : "Unable to verify payment right now. Check the payment status before retrying.",
        details:
          !timedOut && process.env.NODE_ENV === "development"
            ? String(error)
            : undefined,
      },
      { status: timedOut ? 504 : 500 }
    )
  }
}
