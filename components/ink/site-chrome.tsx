"use client";

import { usePathname } from "next/navigation";

/**
 * The panel is its own room.
 *
 * The public header and footer belong to the shop, not to the back office, so
 * they step aside under /admin and the panel keeps only its own bar. Every
 * other address is untouched.
 */
export function SiteHeaderSlot({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}

export function SiteFooterSlot({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}
