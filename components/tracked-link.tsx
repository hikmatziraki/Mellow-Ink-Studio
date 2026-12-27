"use client";

import { track } from "@/lib/track";

/** A link that records a click event, then behaves like a normal link. */
export function TrackedLink({
  href,
  slug,
  children,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; slug: string }) {
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        rest.onClick?.(e);
        track({ type: "outbound_click", slug, meta: { href } });
      }}
    >
      {children}
    </a>
  );
}
