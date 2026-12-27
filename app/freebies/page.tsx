import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { ArrowMark } from "@/components/ink/marks";
import { getImages } from "@/lib/studio";
import { publicAssetUrl } from "@/lib/content";

export const metadata: Metadata = {
  title: "Free printables: calendars, trackers and wallpapers",
  description:
    "Free line-art printables from MellowInk Studio: a tear-off calendar, habit trackers and phone wallpapers. No signup, personal use.",
  alternates: { canonical: "/freebies" },
};

export default async function FreebiesPage() {
  const images = await getImages();
  const free = images.filter((i) => i.type === "free");

  return (
    <div className="wrap max-w-2xl py-10 sm:py-14">
      <h1 className="type-h1">Free pages</h1>
      <p className="type-body mt-2">
        Print at 100% on A4 or US Letter. Nothing to sign up for.
      </p>

      <ul className="mt-8 border-t border-ink/12">
        {free.map((item) => {
          const file = publicAssetUrl(item.download_path);

          return (
            <li key={item.id} className="flex gap-4 border-b border-ink/12 py-5">
              <Link href={`/p/${item.slug}`} className="w-20 shrink-0 sm:w-24">
                <ArtPlate image={item} ratio="1/1" />
              </Link>

              <div className="min-w-0 flex-1">
                <Link href={`/p/${item.slug}`} className="ink-link text-ink">
                  <span className="type-h3">{item.title}</span>
                </Link>
                <p className="type-meta mt-1 line-clamp-2">{item.description}</p>

                <div className="mt-2.5">
                  {file ? (
                    <a href={file} target="_blank" rel="noopener" className="btn btn-red">
                      Download
                      <ArrowMark className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <p className="type-meta">File coming on the first</p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="type-meta mt-6">
        Personal use only, so please don&apos;t resell or re-upload the files.{" "}
        <Link href="/license" className="ink-link text-ink">
          Read the licence
        </Link>
        .
      </p>
    </div>
  );
}
