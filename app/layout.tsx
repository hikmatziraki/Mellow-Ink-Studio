import type { Metadata, Viewport } from "next";

// Self-hosted brand fonts (no Google Fonts request, no render-blocking CDN).
// Jost — headings. Zen Kaku Gothic New — body copy.
import "@fontsource/jost/latin-400.css";
import "@fontsource/jost/latin-500.css";
import "@fontsource/jost/latin-600.css";
import "@fontsource/zen-kaku-gothic-new/latin-400.css";
import "@fontsource/zen-kaku-gothic-new/latin-500.css";
import "@fontsource/zen-kaku-gothic-new/latin-700.css";

import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileTabBar } from "@/components/mobile-tabbar";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MellowInk Studio — slow line-art printables",
    template: "%s · MellowInk Studio",
  },
  description:
    "Free monthly printables, wallpapers and slow line-art goods drawn by hand. A sleeping cat, a sheet of paper, and no rush at all.",
  openGraph: {
    type: "website",
    siteName: "MellowInk Studio",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "MellowInk Studio" }],
  },
  twitter: { card: "summary_large_image" },
  other: process.env.NEXT_PUBLIC_PINTEREST_VERIFICATION
    ? { "p:domain_verify": process.env.NEXT_PUBLIC_PINTEREST_VERIFICATION }
    : {},
};

export const viewport: Viewport = {
  themeColor: "#FFF9F5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="paper-grain min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="pb-16 sm:pb-0">
          {children}
        </main>
        <SiteFooter />
        <MobileTabBar />
      </body>
    </html>
  );
}
