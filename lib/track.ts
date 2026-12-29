export type EventType = "page_view" | "download" | "outbound_click" | "signup";

/**
 * Fire-and-forget analytics. It never blocks the interface, never carries an
 * IP address, and the server decides what is actually stored.
 */
export type TrackPayload = {
  type: EventType;
  slug?: string;
  meta?: Record<string, unknown>;
  /** where the browser was, and what brought it here */
  path?: string;
  ref?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
};

const ENDPOINT = "/api/track";

/**
 * Two ways to send the same thing, because a visit that is not sent is a number
 * the studio will never see. The beacon is tried first: it survives the page
 * being closed a moment later. If the browser refuses it, a keepalive fetch does
 * the same job. If both fail, the page carries on and nothing is broken.
 */
export function track(payload: TrackPayload) {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
      try {
        if (navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }))) return;
      } catch {
        /* fall through to fetch */
      }
    }
    void fetch(ENDPOINT, {
      method: "POST",
      body,
      keepalive: true,
      headers: { "content-type": "application/json" },
    }).catch(() => {});
  } catch {
    /* analytics must never break the page */
  }
}
