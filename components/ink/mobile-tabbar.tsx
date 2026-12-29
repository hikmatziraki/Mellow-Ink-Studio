"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Four destinations, thumb height, at the bottom edge — where a phone
 * visitor from Pinterest actually reaches.
 */
const TABS = [
  { href: "/freebies", label: "Free", d: "M4 5.5h12v9H4zM4 8.5h12M7.2 3.6v1.9M12.8 3.6v1.9" },
  { href: "/collections", label: "Sets", d: "M3.2 3.6h13.6v12.8H3.2zM6.4 6.8h7.2M6.4 10h7.2" },
  { href: "/picks", label: "Picks", d: "M4 16l1.6-4.2L13 4.4l2.6 2.6L8.2 14.4zM11.4 6l2.6 2.6" },
  { href: "/contact", label: "Contact", d: "M3 5.4h14v9.2H3zM3 6l7 5 7-5" },
];

export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[color:var(--line-soft)] bg-card/95 backdrop-blur-md sm:hidden"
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
                  active ? "text-red" : "text-ink/70"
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
