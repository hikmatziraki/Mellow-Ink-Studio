import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { kabulMoment } from "@/lib/admin-stats";

/**
 * The subscriber list, as a CSV the studio owner can open anywhere.
 *
 * The file leaves this server only for a signed in session; anyone else gets a
 * plain 401 with no hint about what is inside.
 */

function cell(value: string | null): string {
  const text = value ?? "";
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET() {
  const user = await currentAdmin();
  if (!user) {
    return new Response("Sign in first.", { status: 401 });
  }

  const sb = await supabaseAuth();
  const { data, error } = await sb!
    .from("subscribers")
    .select("email,created_at,source,consent")
    .order("created_at", { ascending: false });

  if (error) {
    return new Response(`The list could not be read: ${error.message}`, { status: 500 });
  }

  const header = ["email", "joined_kabul", "joined_utc", "source", "consent"];
  const lines = [header.join(",")];

  for (const row of data ?? []) {
    lines.push(
      [
        cell(row.email),
        cell(kabulMoment(row.created_at)),
        cell(row.created_at),
        cell(row.source ?? ""),
        row.consent ? "yes" : "no",
      ].join(","),
    );
  }

  const body = lines.join("\n");
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="subscribers-${stamp}.csv"`,
      "cache-control": "no-store",
    },
  });
}
