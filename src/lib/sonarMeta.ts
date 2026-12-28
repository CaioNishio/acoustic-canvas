type MetaEvent = "AddToCart" | "InitiateCheckout" | "Contact";

/** Non-blocking telemetry: the public Pixel script enforces consent. */
export function trackSonarMeta(event: MetaEvent, data: Record<string, string | number> = {}) {
  try {
    (window as Window & { sonarMetaTrack?: (event: MetaEvent, data: Record<string, string | number>) => void }).sonarMetaTrack?.(event, data);
  } catch { /* Analytics must never interrupt a quote or checkout. */ }
}
