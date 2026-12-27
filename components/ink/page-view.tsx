"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/track";

/**
 * One page view per route change, sent to the server route so the
 * browser never touches the database directly. Admin pages are excluded.
 */
export function PageView() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) return;

    const params = new URLSearchParams(window.location.search);
    track({
      type: "page_view",
      slug: pathname.replace(/^\//, "") || "home",
      meta: {
        path: pathname,
        ref: document.referrer ? new URL(document.referrer).hostname : null,
        utm: params.get("utm_source"),
      },
    });
  }, [pathname]);

  return null;
}
