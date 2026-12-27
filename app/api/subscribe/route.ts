import { NextResponse } from "next/server";
import { supabasePublic } from "@/lib/supabase-server";

/** Simple in-memory throttle per instance. Supabase also has a DB-level guard. */
const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { email, consent } = (body ?? {}) as { email?: unknown; consent?: unknown };

  if (typeof email !== "string" || !EMAIL_RE.test(email.trim()) || email.trim().length > 254) {
    return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  }
  if (consent !== true) {
    return NextResponse.json({ error: "Please tick the consent box first." }, { status: 400 });
  }

  // The anon key is enough: RLS allows inserts here and nothing else.
  const sb = supabasePublic();
  if (!sb) {
    // Before Supabase is connected (Step 2) we accept and log nothing.
    console.info("[subscribe] Supabase not configured; would store:", email.trim().toLowerCase());
    return NextResponse.json({ ok: true, stored: false });
  }

  const { error } = await sb
    .from("subscribers")
    .insert({ email: email.trim().toLowerCase(), consent: true, source: "website" });

  // Duplicate email is fine — don't leak whether an address exists.
  if (error && error.code !== "23505") {
    console.error("[subscribe]", error.message);
    return NextResponse.json({ error: "Couldn't save that right now." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, stored: true });
}
