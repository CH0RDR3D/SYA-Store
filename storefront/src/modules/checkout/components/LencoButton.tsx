"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { HttpTypes } from "@medusajs/types"
import { placeOrder, initiatePaymentSession } from "../../../lib/data/cart"
import Spinner from "../../common/icons/spinner"

declare global {
  interface Window {
    LencoPay?: any
  }
}

const LENCO_SCRIPT_ID = "lenco-inline-script"

interface LencoButtonProps {
  cart: HttpTypes.StoreCart
}

const isNextRedirectError = (error: unknown) => {
  if (!error || typeof error !== "object") {
    return String(error).includes("NEXT_REDIRECT")
  }

  const redirectError = error as { message?: unknown; digest?: unknown }
  return (
    redirectError.message === "NEXT_REDIRECT" ||
    (typeof redirectError.digest === "string" &&
      redirectError.digest.startsWith("NEXT_REDIRECT"))
  )
}

export default function LencoButton({ cart }: LencoButtonProps) {
  const [submitting, setSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string>("Processing payment...")
  const [scriptReady, setScriptReady] = useState(
    typeof window !== "undefined" && Boolean(window.LencoPay)
  )
  const [runtimePublicKey, setRuntimePublicKey] = useState<string>("")
  const [isSandboxEnv, setIsSandboxEnv] = useState<boolean>(true)
  const [keyResolved, setKeyResolved] = useState(false)
  const [configurationError, setConfigurationError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pendingReference, setPendingReference] = useState<string | null>(null)
  const [paymentNeedsReview, setPaymentNeedsReview] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const verifyPollRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const stopVerifyPolling = useCallback(() => {
    if (verifyPollRef.current) {
      clearTimeout(verifyPollRef.current)
      verifyPollRef.current = null
    }
  }, [])

  // Resolve whether sandbox or live script should be loaded
  const getScriptSrc = useCallback(() => {
    const key =
      runtimePublicKey ||
      process.env.NEXT_PUBLIC_LENCO_KEY ||
      process.env.NEXT_PUBLIC_LENCO_PUBLIC_KEY ||
      ""

    const isSandbox =
      isSandboxEnv ||
      key.includes("test") ||
      key.includes("sandbox") ||
      process.env.NEXT_PUBLIC_LENCO_ENV === "sandbox"

    return isSandbox
      ? "https://pay.sandbox.lenco.co/js/v1/inline.js"
      : "https://pay.lenco.co/js/v1/inline.js"
  }, [runtimePublicKey, isSandboxEnv])

  const injectLencoScript = useCallback(() => {
    if (typeof window === "undefined") return

    const src = getScriptSrc()
    const existing = document.getElementById(LENCO_SCRIPT_ID) as HTMLScriptElement | null

    if (existing) {
      if (existing.src === src && window.LencoPay) {
        setScriptReady(true)
        return
      }
      if (existing.src !== src || existing.dataset.loadError === "true") {
        existing.remove()
      } else {
        return
      }
    }

    const script = document.createElement("script")
    script.id = LENCO_SCRIPT_ID
    script.src = src
    script.async = true
    script.onload = () => {
      if (window.LencoPay) {
        setScriptReady(true)
        setLoadError(null)
      } else {
        script.dataset.loadError = "true"
      }
    }
    script.onerror = () => {
      script.dataset.loadError = "true"
      script.remove()
      setLoadError("Failed to load Lenco payment script. Please check your connection and retry.")
    }
    document.head.appendChild(script)
  }, [getScriptSrc])

  const startPolling = useCallback(
    (timeoutMs = 8000) => {
      stopPolling()
      injectLencoScript()
      const deadline = Date.now() + timeoutMs

      pollRef.current = setInterval(() => {
        if (window.LencoPay) {
          stopPolling()
          setScriptReady(true)
          setLoadError(null)
          return
        }
        if (Date.now() > deadline) {
          stopPolling()
          if (!window.LencoPay) {
            document.getElementById(LENCO_SCRIPT_ID)?.remove()
            setLoadError("Lenco payment widget timed out while initializing. Please retry.")
          }
        }
      }, 150)
    },
    [injectLencoScript, stopPolling]
  )

  // Fetch runtime configuration from server
  useEffect(() => {
    let mounted = true
    const controller = new AbortController()
    const abortTimer = setTimeout(() => controller.abort(), 4000)

    fetch("/api/lenco/config", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Unable to load payment configuration")
        }
        return res.json()
      })
      .then((data) => {
        if (!mounted) return
        const publicKey =
          typeof data.publicKey === "string" ? data.publicKey.trim() : ""
        if (!publicKey) {
          setConfigurationError(
            "Lenco is not configured. Add a sandbox public key and server secret key to the storefront environment, then restart it."
          )
          return
        }
        if (data.serverVerificationConfigured !== true) {
          setConfigurationError(
            "Lenco server verification is not configured. Add LENCO_SECRET_KEY to the storefront server environment, then restart it."
          )
          return
        }
        setRuntimePublicKey(publicKey)
        if (typeof data.isSandbox === "boolean") {
          setIsSandboxEnv(data.isSandbox)
        }
      })
      .catch((configError: Error) => {
        if (mounted) {
          setConfigurationError(
            controller.signal.aborted
              ? "Loading Lenco configuration timed out. Check the storefront server and retry."
              : configError.message || "Unable to load Lenco configuration"
          )
        }
      })
      .finally(() => {
        clearTimeout(abortTimer)
        if (mounted) {
          setKeyResolved(true)
        }
      })

    return () => {
      mounted = false
      clearTimeout(abortTimer)
      controller.abort()
    }
  }, [])

  // Inject script once key & environment are determined
  useEffect(() => {
    if (configurationError) return
    if (window.LencoPay) {
      setScriptReady(true)
      return
    }

    if (!keyResolved) return

    injectLencoScript()
    startPolling(5000)

    return () => {
      stopPolling()
      stopVerifyPolling()
    }
  }, [
    configurationError,
    keyResolved,
    injectLencoScript,
    startPolling,
    stopPolling,
    stopVerifyPolling,
  ])

  const verifyAndCompleteOrder = useCallback(
    async (reference: string, attempt = 0) => {
      stopVerifyPolling()
      setSubmitting(true)
      setError(null)
      setNotice(null)
      setStatusMessage(
        attempt > 0 ? "Confirming payment with Lenco..." : "Verifying payment..."
      )

      try {
        const params = new URLSearchParams({
          reference,
          cart_id: cart.id,
        })
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 17_000)
        let verifyResponse: Response
        let verifyData: any
        try {
          verifyResponse = await fetch(
            `/api/lenco/verify?${params.toString()}`,
            { cache: "no-store", signal: controller.signal }
          )
          verifyData = await verifyResponse.json()
        } catch {
          setError(
            controller.signal.aborted
              ? "Payment status check timed out. Check the payment status before retrying."
              : "Unable to verify this payment. Check its status before retrying; contact Customer Care with your payment reference."
          )
          setSubmitting(false)
          return
        } finally {
          clearTimeout(timeoutId)
        }

        const transactionStatus = String(
          verifyData?.status || verifyData?.data?.status || ""
        ).toLowerCase()
        const isSuccessful =
          verifyResponse.ok &&
          (verifyData?.success === true ||
            ["successful", "settled", "completed"].includes(transactionStatus))

        if (!isSuccessful) {
          const message =
            verifyData?.message ||
            verifyData?.error ||
            "Lenco has not confirmed this payment yet."
          if (
            verifyData?.status === "mismatch" ||
            verifyData?.referenceMismatch === true
          ) {
            setPendingReference(null)
            setPaymentNeedsReview(true)
            setError(
              `${message} Do not retry payment; contact Customer Care with reference ${reference}.`
            )
            setSubmitting(false)
            return
          }

          const isPending =
            verifyData?.pending === true ||
            ["pending", "pay-offline", "processing", "initiated"].includes(
              transactionStatus
            )

          if (isPending && attempt < 24) {
            setNotice(
              "Awaiting payment confirmation (approve on your phone if using Mobile Money)..."
            )
            setSubmitting(false)
            verifyPollRef.current = setTimeout(() => {
              void verifyAndCompleteOrder(reference, attempt + 1)
            }, 4000)
            return
          }

          if (!verifyResponse.ok || isPending) {
            setNotice(
              `${message} The order will be completed only after Lenco confirms payment.`
            )
          } else {
            setPendingReference(null)
            setError(message)
          }
          setSubmitting(false)
          return
        }

        setPendingReference(null)
        setStatusMessage("Payment verified. Completing your order...")
        await initiatePaymentSession(cart, { provider_id: "pp_system_default" })
        await placeOrder(cart.id)
      } catch (orderError) {
        if (isNextRedirectError(orderError)) {
          throw orderError
        }
        setPendingReference(reference)
        setError(
          `Payment was verified, but the order could not be completed. Contact Customer Care with reference ${reference}.`
        )
        setSubmitting(false)
      }
    },
    [cart, stopVerifyPolling]
  )

  const performPayment = () => {
    if (!window.LencoPay) {
      setError("Payment widget unavailable. Please refresh and try again.")
      setSubmitting(false)
      return
    }

    const publicKey =
      runtimePublicKey ||
      process.env.NEXT_PUBLIC_LENCO_KEY ||
      process.env.NEXT_PUBLIC_LENCO_PUBLIC_KEY ||
      process.env.LENCO_PUBLIC_KEY

    if (!publicKey) {
      setError("Lenco public key is not configured. Please contact support.")
      setSubmitting(false)
      return
    }

    const amount = Number(cart.total ?? 0)
    let currency = (cart.currency_code || "ZMW").toUpperCase()
    if (currency === "ZMK") currency = "ZMW"

    const email = cart.email?.trim()
    if (!email) {
      setError("Enter a valid email address in checkout before paying with Lenco.")
      setSubmitting(false)
      return
    }
    const firstName = cart.shipping_address?.first_name || "Customer"
    const lastName = cart.shipping_address?.last_name || ""
    const phone = cart.shipping_address?.phone || ""
    const reference = `ref-${cart.id}-${Date.now()}`

    try {
      let paymentFlowHandled = false

      window.LencoPay.getPaid({
        key: publicKey,
        reference,
        email,
        amount,
        currency,
        channels: ["card", "mobile-money"],
        customer: {
          firstName,
          lastName,
          phone,
          email,
        },
        onSuccess: async (response: any) => {
          paymentFlowHandled = true
          const returnedRef =
            typeof response?.reference === "string" &&
            response.reference.startsWith(`ref-${cart.id}-`)
              ? response.reference
              : reference
          setPendingReference(returnedRef)
          await verifyAndCompleteOrder(returnedRef)
        },
        onClose: () => {
          setSubmitting(false)
          if (!paymentFlowHandled) {
            setNotice(
              "The payment window closed before a success response. If you approved a payment, check its status before retrying."
            )
          }
        },
        onConfirmationPending: async (response: any) => {
          paymentFlowHandled = true
          const returnedRef =
            typeof response?.reference === "string" &&
            response.reference.startsWith(`ref-${cart.id}-`)
              ? response.reference
              : reference
          setPendingReference(returnedRef)
          setNotice(
            "Mobile money approval is pending. Confirm it on your phone — we are checking your payment status automatically."
          )
          await verifyAndCompleteOrder(returnedRef)
        },
        onError: (sdkError: any) => {
          paymentFlowHandled = true
          setError("Payment gateway error: " + (sdkError?.message || "Payment attempt failed"))
          setSubmitting(false)
        },
      })
    } catch (widgetException: any) {
      setError("Could not launch payment widget: " + (widgetException?.message || "Unknown error"))
      setSubmitting(false)
    }
  }

  const handlePayment = () => {
    setError(null)
    setNotice(null)

    if (!window.LencoPay) {
      setScriptReady(false)
      startPolling(6000)
      setError("Initializing payment gateway. Please tap again in a moment.")
      return
    }

    setSubmitting(true)
    setStatusMessage("Preparing payment...")
    performPayment()
  }

  if (configurationError) {
    return (
      <div
        className="w-full rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-[var(--text-primary)]"
        role="alert"
      >
        {configurationError}
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center w-full gap-y-2">
        <div className="w-full flex items-center justify-center gap-x-2 px-6 py-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{loadError}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoadError(null)
            setScriptReady(false)
            startPolling(5000)
          }}
          className="text-xs text-amber-500 hover:underline font-medium"
        >
          Retry loading payment gateway
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center w-full gap-y-2">
      <button
        type="button"
        onClick={handlePayment}
        disabled={submitting || Boolean(pendingReference) || paymentNeedsReview}
        className="w-full flex items-center justify-center gap-x-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-md"
        data-testid="pay-with-lenco-button"
      >
        {submitting ? (
          <>
            <Spinner className="animate-spin text-black" size="18" />
            <span>{statusMessage}</span>
          </>
        ) : !scriptReady ? (
          <>
            <Spinner className="animate-spin text-black" size="18" />
            <span>Initializing Cashless Pay...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span>Cashless Pay</span>
          </>
        )}
      </button>

      {error && (
        <div className="w-full text-center">
          <p className="text-xs text-red-500 font-medium" role="alert">{error}</p>
        </div>
      )}
      {notice && (
        <p
          className="w-full text-center text-xs text-amber-700 dark:text-amber-300"
          role="status"
        >
          {notice}
        </p>
      )}
      {pendingReference && !submitting && !paymentNeedsReview && (
        <button
          type="button"
          onClick={() => void verifyAndCompleteOrder(pendingReference)}
          className="text-xs font-medium text-amber-600 hover:underline"
        >
          Check payment status
        </button>
      )}
    </div>
  )
}
