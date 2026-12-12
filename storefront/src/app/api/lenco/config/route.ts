import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const hostname = new URL(request.url).hostname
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
  ).trim().toLowerCase()
  const keySuggestsSandbox = /test|sandbox/i.test(publicKey)
  const urlSuggestsSandbox = /test|sandbox/i.test(process.env.LENCO_BASE_URL || "")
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
