import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminNav, Notice, Panel, Shell } from "@/components/admin/ui";
import { kabulMoment } from "@/lib/admin-stats";
import { deleteSubscriber } from "../actions";

export const metadata: Metadata = {
  title: "Subscribers",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Subscriber = {
  id: string;
  email: string;
  consent: boolean;
  source: string | null;
  created_at: string;
};

export default async function SubscribersPage() {
  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <Notice>
          Sign in to see this page.{" "}
          <Link href="/admin" className="underline decoration-ink/30">
            Go to the panel
          </Link>
        </Notice>
      </Shell>
    );
  }

  const sb = await supabaseAuth();
  const { data, error } = await sb!
    .from("subscribers")
    .select("id,email,consent,source,created_at")
    .order("created_at", { ascending: false })
    .limit(1000);

  const list = (data ?? []) as Subscriber[];

  return (
    <Shell wide>
      <p className="font-heading text-[11px] tracking-[0.22em] text-red">Email list</p>
      <h1 className="mt-1 font-heading text-[24px]">Subscribers</h1>
      <p className="mt-1 text-[12.5px] text-ink/65">
        {list.length} {list.length === 1 ? "person" : "people"}. Times are Kabul time. Everyone here
        said yes to the monthly page.
      </p>

      <AdminNav active="/admin/subscribers" />

      {error && (
        <div className="mt-5">
          <Notice>The list could not be read: {error.message}</Notice>
        </div>
      )}

      <Panel
        title="Export"
        hint="The CSV opens in Excel or Google Sheets. One column for the email, one for the day it joined, one for where it came from."
      >
        <Link
          href="/admin/export/subscribers"
          className="inline-flex min-h-10 items-center rounded-full bg-ink px-5 font-heading text-[11px] text-paper"
        >
          Get the CSV
        </Link>
      </Panel>

      <Panel title="The list" hint="If someone asks to leave, delete them here.">
        {list.length === 0 ? (
          <p className="text-[13px] text-ink/70">Nobody has signed up yet.</p>
        ) : (
          <ul className="divide-y divide-ink/8">
            {list.map((sub) => (
              <li key={sub.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[13px]">{sub.email}</p>
                  <p className="text-[10.5px] text-ink/60">
                    {kabulMoment(sub.created_at)}
                    {sub.source ? ` · ${sub.source}` : ""}
                  </p>
                </div>
                <form action={deleteSubscriber}>
                  <input type="hidden" name="id" value={sub.id} />
                  <button className="min-h-8 rounded-full border border-red/30 px-2.5 text-[10.5px] text-red">
                    Delete
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </Shell>
  );
}
