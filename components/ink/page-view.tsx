"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/track";

/**
 * One page view per route change, sent to the server route so the
 * browser never touches the database directly. Admin pages are excluded.
 *
 * A second guard lives in the tab: if the same path already counted inside the
 * last three seconds, it does not count again. Without it, a double mount or a
 * fast double tap writes two views for one visit, and the numbers stop being
 * worth reading.
 */
const GUARD_MS = 3000;

export function PageView() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) return;

    try {
      const key = `mellowink:view:${pathname}`;
      const last = Number(window.sessionStorage.getItem(key) ?? 0);
      if (Number.isFinite(last) && Date.now() - last < GUARD_MS) return;
      window.sessionStorage.setItem(key, String(Date.now()));
    } catch {
      /* a browser that refuses storage still gets its view counted once */
    }

    const params = new URLSearchParams(window.location.search);
    let ref: string | null = null;
    try {
      ref = document.referrer ? new URL(document.referrer).hostname : null;
    } catch {
      ref = null;
    }

    // A piece keeps its own name, so a visit to a product page sits next to the
    // downloads of that piece instead of being filed under "p".
    const piece = pathname.startsWith("/p/")
      ? pathname.slice(3)
      : pathname.replace(/^\//, "") || "home";

    track({
      type: "page_view",
      slug: piece,
      path: pathname,
      ref,
      utmSource: params.get("utm_source"),
      utmMedium: params.get("utm_medium"),
      meta: { path: pathname, ref, utm: params.get("utm_source") },
    });
  }, [pathname]);

  return null;
}
