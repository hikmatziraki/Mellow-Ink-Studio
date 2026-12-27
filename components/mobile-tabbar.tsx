"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Thumb-height navigation for phones — most visitors arrive from Pinterest
 * on a phone, so the four real destinations live at the bottom edge.
 */
const TABS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/freebies", label: "Free", icon: "calendar" },
  { href: "/shop", label: "Shop", icon: "bag" },
  { href: "/picks", label: "Picks", icon: "pen" },
] as const;

const PATHS: Record<string, string> = {
  home: "M3 9.5 10 3.5l7 6V16a1 1 0 0 1-1 1h-4v-4H8v4H4a1 1 0 0 1-1-1z",
  calendar: "M4 6h12v10H4zM4 9h12M7.5 3.5v2M12.5 3.5v2",
  bag: "M5 7h10l-1 9H6zM7.5 7V5.5a2.5 2.5 0 0 1 5 0V7",
  pen: "M4 16l1.5-4L13 4.5 15.5 7 8 14.5zM11.5 6 14 8.5",
};

export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper/95 backdrop-blur-sm sm:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md items-stretch">
        {TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 pt-1.5 pb-1 font-heading text-[9.5px] tracking-[0.12em] uppercase transition-colors ${
                  active ? "text-red" : "text-ink/55"
                }`}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={active ? 1.7 : 1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d={PATHS[tab.icon]} />
                </svg>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
