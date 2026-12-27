import { NextResponse } from "next/server";
import { supabasePublic } from "@/lib/supabase-server";

const ALLOWED = new Set(["page_view", "download", "outbound_click", "signup"]);

const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 30;

function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function text(value: unknown, limit: number): string | null {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, limit) : null;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (rateLimited(ip)) return new NextResponse(null, { status: 204 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  const { type, slug, meta, path, ref, utmSource, utmMedium } = (body ?? {}) as {
    type?: unknown;
    slug?: unknown;
    meta?: unknown;
    path?: unknown;
    ref?: unknown;
    utmSource?: unknown;
    utmMedium?: unknown;
  };

  if (typeof type !== "string" || !ALLOWED.has(type)) {
    return new NextResponse(null, { status: 204 });
  }

  const safeSlug = typeof slug === "string" ? slug.slice(0, 120) : null;
  const safeMeta =
    meta && typeof meta === "object" && !Array.isArray(meta)
      ? JSON.parse(JSON.stringify(meta).slice(0, 1000))
      : null;

  // The anon key is enough: RLS allows inserts here and nothing else.
  const sb = supabasePublic();
  if (sb) {
    // The source columns are what the panel reads. A visit that arrived on a
    // shared link lands here with the host it came from, or the tag on the link.
    const { error } = await sb.from("events").insert({
      type,
      slug: safeSlug,
      meta: safeMeta,
      path: text(path, 300),
      referrer_host: text(ref, 120),
      utm_source: text(utmSource, 80),
      utm_medium: text(utmMedium, 80),
    });
    if (error) console.error("[track]", error.message);
  }

  return new NextResponse(null, { status: 204 });
}
