"use client";

import { track } from "@/lib/track";

/** A link that records a click event, then behaves like a normal link. */
export function TrackedLink({
  href,
  slug,
  event = "outbound_click",
  children,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  slug: string;
  /** `download` for files, `outbound_click` for stores */
  event?: "download" | "outbound_click";
}) {
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        rest.onClick?.(e);
        track({ type: event, slug, meta: { href } });
      }}
    >
      {children}
    </a>
  );
}
