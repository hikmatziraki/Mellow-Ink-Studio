/** Fire-and-forget analytics into the events table. Never blocks the UI. */
export function track(payload: {
  type: "click" | "download" | "subscribe";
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
