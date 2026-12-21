import { NextResponse } from "next/server"

function getRequestHostname(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const hostHeader = forwardedHost || request.headers.get("host")
  if (hostHeader) {
    // Take first host if comma-separated and strip port
    return hostHeader.split(",")[0].trim().split(":")[0].toLowerCase()
  }
  try {
    return new URL(request.url).hostname.toLowerCase()
  } catch {
    return ""
  }
}

export async function GET(request: Request) {
  const hostname = getRequestHostname(request)
  const isLocalRequest =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1"

  const publicKey =
    process.env.NEXT_PUBLIC_LENCO_KEY ||
    process.env.NEXT_PUBLIC_LENCO_PUBLIC_KEY ||
    process.env.LENCO_PUBLIC_KEY ||
    ""

  const serverKey =
    process.env.LENCO_SECRET_KEY ||
    process.env.LENCO_API_KEY ||
    process.env.LENCO_KEY ||
    ""

  const environment = (
    process.env.LENCO_ENV ||
    process.env.NEXT_PUBLIC_LENCO_ENV ||
    ""
  )
    .trim()
    .toLowerCase()

  const keySuggestsSandbox = /test|sandbox/i.test(publicKey)
  const urlSuggestsSandbox = /test|sandbox/i.test(
    process.env.LENCO_BASE_URL || ""
  )

  const isSandbox =
    process.env.NODE_ENV !== "production" ||
    isLocalRequest ||
    (environment
      ? !["live", "production", "prod"].includes(environment)
      : !publicKey || keySuggestsSandbox || urlSuggestsSandbox)

  return NextResponse.json({
    publicKey,
    isSandbox,
    serverVerificationConfigured: Boolean(serverKey),
  })
}
