import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentAdmin, supabaseAuth } from "@/lib/supabase-auth";
import { AdminNav, Notice, Panel, Shell } from "@/components/admin/ui";
import { CopyField } from "@/components/admin/copy-field";
import { pinKit } from "@/lib/pin-kit";
import { publicAssetUrl } from "@/lib/studio";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pin Kit",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export default async function PinKitPage({ params }: Params) {
  const user = await currentAdmin();
  if (!user) {
    return (
      <Shell>
        <Notice>
          Sign in to see the Pin Kit.{" "}
          <Link href="/admin" className="underline decoration-ink/30">
            Go to the panel
          </Link>
        </Notice>
      </Shell>
    );
  }

  const { slug } = await params;
  const sb = await supabaseAuth();
  const { data } = await sb!
    .from("images")
    .select("slug,title,description,alt_text,preview_path,study,is_published")
    .eq("slug", slug)
    .maybeSingle();

  if (!data) notFound();

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mellowink.vercel.app").replace(
    /\/$/,
    "",
  );
  const preview = publicAssetUrl(data.preview_path);
  const kit = pinKit({
    title: data.title,
    description: data.description,
    altText: data.alt_text,
    slug: data.slug,
    study: data.study ?? "print",
    siteUrl,
    imageUrl: preview ? `${siteUrl}${preview}` : null,
  });

  const everything = [kit.title, "", kit.description, "", kit.hashtags, "", kit.link].join("\n");

  return (
    <Shell wide>
      <p className="font-heading text-[11px] tracking-[0.22em] text-red">Pin Kit</p>
      <h1 className="mt-1 font-heading text-[24px]">{data.title}</h1>
      <p className="mt-1 text-[12.5px] text-ink/65">
        Everything one pin needs, ready to copy. Nothing here carries a dash.
      </p>

      <AdminNav active="" />

      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,180px)_1fr]">
        <div>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={kit.alt} className="w-full rounded-lg border border-ink/10" />
          ) : (
            <p className="rounded-lg border border-ink/15 p-3 text-[11.5px] text-ink/60">
              This piece has no preview image yet.
            </p>
          )}
          <p className="mt-2 text-[10.5px] leading-relaxed text-ink/60">{kit.note}</p>
        </div>

        <div className="min-w-0">
          <CopyField label="Pin title" value={kit.title} rows={2} />
          <CopyField label="Pin description" value={kit.description} rows={4} />
          <CopyField label="Hashtags" value={kit.hashtags} rows={2} />
          <CopyField label="Image alt text" value={kit.alt} rows={3} />
          <CopyField label="Destination link" value={kit.link} rows={1} mono />
          <CopyField label="Image link" value={kit.imageLink} rows={1} mono />
          <CopyField label="All of it at once" value={everything} rows={6} />
        </div>
      </div>

      <Panel title="Board and order of work" hint="One board name, so the pins sit together.">
        <p className="text-[13px]">{kit.board}</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[12.5px] leading-relaxed text-ink/75">
          <li>Save the image above, or use the image link.</li>
          <li>Copy the title, the description and the hashtags.</li>
          <li>Paste the destination link so the pin opens the {data.title} page.</li>
          <li>Two pins a week is enough. More than that starts to look like spam.</li>
        </ol>
      </Panel>

      <p className="mt-8 text-[11.5px] text-ink/60">
        {SITE.name} ·{" "}
        <Link href="/admin" className="underline decoration-ink/30">
          Back to the panel
        </Link>{" "}
        ·{" "}
        <Link href={`/p/${data.slug}`} className="underline decoration-ink/30">
          See the page on the site
        </Link>
      </p>
    </Shell>
  );
}
