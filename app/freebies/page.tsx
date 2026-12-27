import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { ArrowMark } from "@/components/ink/marks";
import { fileKind, getImages, publicAssetUrl } from "@/lib/studio";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Free printables: calendars, trackers, planners and wallpapers",
  description:
    "Every page in the studio, free: a tear-off calendar, a habit tracker, a weekly planner, three prints, a sticker sheet and two wallpapers. No signup, personal use.",
  alternates: { canonical: "/freebies" },
};

export default async function FreebiesPage() {
  const images = await getImages();

  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <h1 className="type-h1">Free pages</h1>
      <p className="type-body mt-2 max-w-[34rem]">
        Everything the studio makes is here and everything is free. Print at 100% on A4 or US Letter.
        Nothing to sign up for, no checkout.
      </p>

      <ul className="mt-8 border-t border-ink/12">
        {images.map((item) => {
          const file = publicAssetUrl(item.download_path);

          return (
            <li key={item.id} className="flex gap-4 border-b border-ink/12 py-5 sm:gap-5">
              <Link href={`/p/${item.slug}`} className="w-24 shrink-0 sm:w-28">
                <ArtPlate image={item} ratio="4/5" />
              </Link>

              <div className="min-w-0 flex-1">
                <Link href={`/p/${item.slug}`} className="ink-link text-ink">
                  <span className="type-h3">{item.title}</span>
                </Link>
                <p className="type-meta mt-1">{item.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {file ? (
                    <a href={file} download className="btn btn-red">
                      Download
                      <ArrowMark className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <p className="type-meta">The file goes up on the first</p>
                  )}
                  <span className="type-label text-ink/60">
                    {fileKind(item.download_path)}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="type-meta mt-6">
        Personal use only: print as many copies as you like, but please don&apos;t resell or
        re-upload the files.{" "}
        <Link href="/license" className="ink-link text-ink">
          Read the licence
        </Link>
        .
      </p>
    </div>
  );
}
