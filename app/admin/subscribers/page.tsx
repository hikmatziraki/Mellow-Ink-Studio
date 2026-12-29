import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminNav, Fold, Head, Notice, Panel, Shell } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/admin-form";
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
        <Notice tone="warn">
          Sign in to see this page.{" "}
          <Link href="/admin" className="ink-link">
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
      <Head
        label="Email list"
        title="Subscribers"
        note={`${list.length} ${list.length === 1 ? "person" : "people"}. Times are Kabul time. Everyone here said yes to the monthly page.`}
        aside={
          <Link
            href="/admin/export/subscribers"
            className="inline-flex min-h-9 items-center rounded-full border border-[color:var(--line)] bg-card px-3.5 font-heading text-[12px] text-ink/80"
          >
            Get the CSV
          </Link>
        }
      />

      <AdminNav active="/admin/subscribers" />

      {error && (
        <div className="mt-5">
          <Notice tone="warn">The list could not be read: {error.message}</Notice>
        </div>
      )}

      <Panel
        title="The list"
        hint="The CSV opens in Excel or Google Sheets: one column for the email, one for the day it joined, one for where it came from. If someone asks to leave, delete them here."
      >
        {list.length === 0 ? (
          <p className="text-[13.5px] text-ink/60">Nobody has signed up yet.</p>
        ) : (
          <>
            <ul>
              {list.slice(0, 5).map((sub) => (
                <li
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--line-soft)] py-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px]">{sub.email}</p>
                    <p className="mt-0.5 text-[11.5px] text-ink/50">
                      {kabulMoment(sub.created_at)}
                      {sub.source ? ` · ${sub.source}` : ""}
                    </p>
                  </div>
                  <AdminForm
                    action={deleteSubscriber}
                    submit="Delete"
                    pendingLabel="…"
                    variant="danger"
                    bar="inline"
                    hidden={{ id: sub.id }}
                    confirm={`Delete ${sub.email} from the list?`}
                  />
                </li>
              ))}
            </ul>

            {list.length > 5 && (
              <Fold title={`Show the other ${list.length - 5}`}>
                <ul>
                  {list.slice(5).map((sub) => (
                    <li
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--line-soft)] py-3 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[14px]">{sub.email}</p>
                        <p className="mt-0.5 text-[11.5px] text-ink/50">
                          {kabulMoment(sub.created_at)}
                          {sub.source ? ` · ${sub.source}` : ""}
                        </p>
                      </div>
                      <AdminForm
                        action={deleteSubscriber}
                        submit="Delete"
                        pendingLabel="…"
                        variant="danger"
                        bar="inline"
                        hidden={{ id: sub.id }}
                        confirm={`Delete ${sub.email} from the list?`}
                      />
                    </li>
                  ))}
                </ul>
              </Fold>
            )}
          </>
        )}
      </Panel>
    </Shell>
  );
}
