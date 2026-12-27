"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Four destinations, thumb height, at the bottom edge — where a phone
 * visitor from Pinterest actually reaches.
 */
const TABS = [
  { href: "/freebies", label: "Free", d: "M4 5.5h12v9H4zM4 8.5h12M7.2 3.6v1.9M12.8 3.6v1.9" },
  { href: "/shop", label: "Shop", d: "M5 6.5h10L14 16H6zM7.6 6.5V5a2.4 2.4 0 0 1 4.8 0v1.5" },
  { href: "/picks", label: "Picks", d: "M4 16l1.6-4.2L13 4.4l2.6 2.6L8.2 14.4zM11.4 6l2.6 2.6" },
  { href: "/about", label: "Studio", d: "M10 3.2 4 6v4.6c0 3.4 2.6 5.5 6 6.2 3.4-.7 6-2.8 6-6.2V6z" },
];

export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper/96 backdrop-blur-sm sm:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md">
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[3.5rem] flex-col items-center justify-center gap-1 pt-1.5 pb-1 font-heading text-[0.58rem] tracking-[0.16em] uppercase transition-colors ${
                  active ? "text-red" : "text-ink/50"
                }`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={active ? 1.7 : 1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d={tab.d} />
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
