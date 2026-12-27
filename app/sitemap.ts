import type { MetadataRoute } from "next";
import { getCollections, getImages } from "@/lib/studio";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pieces, collections] = await Promise.all([getImages(), getCollections()]);
  const now = new Date();
  const routes: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/freebies", priority: 0.9, freq: "weekly" },
    { path: "/collections", priority: 0.7, freq: "monthly" },
    { path: "/picks", priority: 0.7, freq: "monthly" },
    { path: "/about", priority: 0.5, freq: "yearly" },
    { path: "/contact", priority: 0.4, freq: "yearly" },
    { path: "/license", priority: 0.3, freq: "yearly" },
    { path: "/privacy", priority: 0.2, freq: "yearly" },
    { path: "/affiliate-disclosure", priority: 0.3, freq: "yearly" },
  ];

  const pages = routes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));

  const piecesPages = pieces.map((piece) => ({
    url: `${base}/p/${piece.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: piece.type === "free" ? 0.8 : 0.7,
  }));

  const collectionPages = collections.map((c) => ({
    url: `${base}/c/${c.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...pages, ...piecesPages, ...collectionPages];
}
