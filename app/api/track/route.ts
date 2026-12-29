import { NextResponse } from "next/server";
import { supabasePublic } from "@/lib/supabase-server";
import {
  browserOf,
  countryName,
  countryOf,
  deviceLabel,
  deviceOf,
  eventRow,
  fallbackRows,
  userAgentOf,
} from "@/lib/visitor";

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

  const row = eventRow(body, req);
  if (!row) return new NextResponse(null, { status: 204 });

  // The anon key is enough: RLS allows inserts here and nothing else.
  const sb = supabasePublic();
  if (!sb) return new NextResponse(null, { status: 204 });

  // Where the visit came from, where it is, and what it is. Every value is read
  // from the request itself, so a browser cannot write in a country it is not in.
  // The write steps down rather than giving up, because a visit counted with one
  // field missing is worth more than a visit lost.
  for (const attempt of fallbackRows(row)) {
    const { error } = await sb.from("events").insert(attempt);
    if (!error) return new NextResponse(null, { status: 204 });
    console.error("[track]", error.code ?? "", error.message);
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
  const userAgent = userAgentOf(req);
  return NextResponse.json(
    {
      country: countryOf(req),
      countryName: countryName(countryOf(req)),
      device: deviceLabel(deviceOf(userAgent)),
      browser: browserOf(userAgent),
      note: "This is what one visit from this browser would record.",
    },
    { headers: { "cache-control": "no-store" } },
  );
}
