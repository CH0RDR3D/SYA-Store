declare global {
  interface Window {
    google?: any
  }
}

const GOOGLE_MAPS_SCRIPT_ID = "checkout-google-maps-script"

let googleMapsPromise: Promise<void> | null = null

const hasRequiredLibraries = () =>
  Boolean(window.google?.maps?.geometry && window.google?.maps?.places)

const ensureRequiredLibraries = async () => {
  const maps = window.google?.maps
  if (!maps) {
    throw new Error("Google Maps API did not initialize")
  }

  if (typeof maps.importLibrary === "function") {
    await Promise.all([
      maps.importLibrary("geometry"),
      maps.importLibrary("places"),
    ])
  }

  if (!hasRequiredLibraries()) {
    throw new Error("Google Maps geometry and places libraries are unavailable")
  }
}

export const loadGoogleMapsApi = (apiKey: string): Promise<void> => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only be loaded in a browser"))
  }

  if (!apiKey) {
    return Promise.reject(new Error("Google Maps API key is not configured"))
  }

  if (hasRequiredLibraries()) {
    return Promise.resolve()
  }

  if (googleMapsPromise) {
    return googleMapsPromise
  }

  const pending = new Promise<void>((resolve, reject) => {
    let script = document.getElementById(
      GOOGLE_MAPS_SCRIPT_ID
    ) as HTMLScriptElement | null

    if (script?.dataset.loadError === "true") {
      script.remove()
      script = null
    }

    const handleLoad = () => {
      void ensureRequiredLibraries().then(resolve, reject)
    }

    const handleError = () => {
      if (script) {
        script.dataset.loadError = "true"
        script.remove()
      }
      reject(new Error("Failed to load Google Maps script"))
    }

    if (script) {
      if (script.dataset.loaded === "true" || window.google?.maps) {
        handleLoad()
      } else {
        script.addEventListener("load", handleLoad, { once: true })
        script.addEventListener("error", handleError, { once: true })
      }
      return
    }

    script = document.createElement("script")
    script.id = GOOGLE_MAPS_SCRIPT_ID
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=geometry,places`
    script.async = true
    script.defer = true
    script.addEventListener(
      "load",
      () => {
        script!.dataset.loaded = "true"
        handleLoad()
      },
      { once: true }
    )
    script.addEventListener("error", handleError, { once: true })
    document.head.appendChild(script)
  })

  googleMapsPromise = pending.catch((error: unknown) => {
    googleMapsPromise = null
    throw error
  })

  return googleMapsPromise
}
