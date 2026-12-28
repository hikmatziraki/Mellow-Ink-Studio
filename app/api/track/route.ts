import { NextResponse } from "next/server";
import { supabasePublic } from "@/lib/supabase-server";
import { browserOf, countryName, deviceOf } from "@/lib/visitor";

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

function header(req: Request, name: string): string | null {
  const value = req.headers.get(name);
  return value && value.trim() ? value.trim() : null;
}

/**
 * The country is read from the network the visit came in on, before the page
 * ever loads, and the host hands it to this route in a header. Only the two
 * letter code is kept. The address behind it is never read and never stored,
 * which is why the panel can say where a reader is without knowing who they are.
 */
function countryOf(req: Request): string | null {
  const raw =
    header(req, "x-vercel-ip-country") ??
    header(req, "cf-ipcountry") ??
    header(req, "x-country") ??
    null;
  const code = raw?.toUpperCase();
  return code && /^[A-Z0-9]{2}$/.test(code) ? code : null;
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
    // Where the visit came from, who it says it is, and where it is. Every value
    // is read from the request itself, so a browser cannot write in a country it
    // is not in. Anything the request did not carry stays empty, and the panel
    // says Not recorded rather than filling the gap.
    const userAgent = header(req, "user-agent");
    const { error } = await sb.from("events").insert({
      type,
      slug: safeSlug,
      meta: safeMeta,
      path: text(path, 300),
      referrer_host: text(ref, 120),
      utm_source: text(utmSource, 80),
      utm_medium: text(utmMedium, 80),
      country: countryOf(req),
      countryName: countryName(countryOf(req)),
      device: deviceOf(userAgent),
      browser: browserOf(userAgent),
    });
    if (error) console.error("[track]", error.message);
  }

  return new NextResponse(null, { status: 204 });
}

/**
 * A check you can do from your own phone: open this address in the browser and
 * it answers with exactly what would be written down for that visit. It stores
 * nothing and it tells you nothing about anyone else, so it is safe to leave
 * here. If the country says Not recorded, the network did not say where it was,
 * and the panel will say the same thing rather than guess.
 */
export async function GET(req: Request) {
  const userAgent = header(req, "user-agent");
  return NextResponse.json(
    {
      country: countryOf(req),
      countryName: countryName(countryOf(req)),
      device: deviceOf(userAgent),
      browser: browserOf(userAgent),
      note: "This is what one visit from this browser would record.",
    },
    { headers: { "cache-control": "no-store" } },
  );
}
