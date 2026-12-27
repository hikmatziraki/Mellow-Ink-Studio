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

export function track(payload: TrackPayload) {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch("/api/track", { method: "POST", body, keepalive: true });
  } catch {
    /* analytics must never break the page */
  }
}
