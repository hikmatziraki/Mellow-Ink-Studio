import type { Metadata, Viewport } from "next";

// Self-hosted brand fonts — no Google Fonts request, no layout shift.
import "@fontsource/jost/latin-400.css";
import "@fontsource/jost/latin-500.css";
import "@fontsource/nunito-sans/latin-400.css";
import "@fontsource/nunito-sans/latin-600.css";

import "./globals.css";
import { SiteHeader } from "@/components/ink/site-header";
import { SiteFooter } from "@/components/ink/site-footer";
import { MobileTabBar } from "@/components/ink/mobile-tabbar";
import { PageView } from "@/components/ink/page-view";
import { SiteFooterSlot, SiteHeaderSlot } from "@/components/ink/site-chrome";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MellowInk Studio: free printables, drawn by hand",
    template: "%s · MellowInk Studio",
  },
  description:
    "Free printables and wallpapers from a small illustration studio: calendars, trackers, planners, prints and sticker sheets. A sleeping cat, a sheet of paper, and no rush at all.",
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
  themeColor: "#ECE2D9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <PageView />
        <div className="site-frame">
          <SiteHeaderSlot>
            <SiteHeader />
          </SiteHeaderSlot>
          <main id="main" className="pb-24 sm:pb-6">
            {children}
          </main>
          <SiteFooterSlot>
            <SiteFooter />
          </SiteFooterSlot>
        </div>
        <MobileTabBar />
      </body>
    </html>
  );
}
