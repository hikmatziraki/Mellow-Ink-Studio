import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { supabaseAdmin } from "@/lib/supabase-server";
import { SITE } from "@/lib/site";

/**
 * One button, one file: every table the site cannot be rebuilt without.
 *
 * Read only, and it asks the database with the signed in user's own session, so
 * row level security is the second lock on the same door. If a service key
 * happens to be on the server it is used first, because a backup that quietly
 * misses rows is worse than no backup at all.
 */

const TABLES = ["images", "collections", "picks", "subscribers", "settings", "redirects", "events"] as const;
const EVENT_LIMIT = 20000;

export async function GET() {
  const user = await currentAdmin();
  if (!user) {
    return new Response("Sign in first.", { status: 401 });
  }

  const db = supabaseAdmin() ?? (await supabaseAuth());
  if (!db) {
    return new Response("Supabase is not connected.", { status: 501 });
  }

  const dump: Record<string, unknown> = {};

  for (const table of TABLES) {
    const query =
      table === "events"
        ? db.from(table).select("*").order("created_at", { ascending: false }).limit(EVENT_LIMIT)
        : db.from(table).select("*");
    const { data, error } = await query;
    dump[table] = error ? { error: error.message } : (data ?? []);
  }

  const payload = {
    site: SITE.name,
    exported_at: new Date().toISOString(),
    exported_by: user.email ?? "admin",
    note:
      "This is a readable copy, not a database dump. Restoring by hand means reading the JSON and putting each table back one row at a time.",
    counts: Object.fromEntries(
      TABLES.map((table) => {
        const rows = dump[table];
        return [table, Array.isArray(rows) ? rows.length : 0];
      }),
    ),
    events_limit: EVENT_LIMIT,
    tables: dump,
  };

  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "");
  const filename = `mellowink-backup-${stamp}.json`;

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
