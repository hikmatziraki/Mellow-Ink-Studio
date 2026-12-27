export type EventType = "page_view" | "download" | "outbound_click" | "signup";

/**
 * Fire-and-forget analytics. It never blocks the interface, never carries an
 * IP address, and the server decides what is actually stored.
 */
export function track(payload: {
  type: EventType;
  slug?: string;
  meta?: Record<string, unknown>;
}) {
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
