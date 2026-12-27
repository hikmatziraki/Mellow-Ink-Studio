import type { Metadata } from "next";
import Link from "next/link";
import { ArtPlate } from "@/components/ink/art-plate";
import { getImages } from "@/lib/studio";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Freebies: calendars, trackers, planners and wallpapers",
  description:
    "Every page in the studio, free: a calendar you tear, a habit tracker, a weekly planner, three prints, a sticker sheet and two wallpapers. No signup, personal use.",
  alternates: { canonical: "/freebies" },
};

export default async function FreebiesPage() {
  const images = await getImages();

  return (
    <div className="wrap py-10 sm:py-16">
      <h1 className="type-h1">Free pages</h1>
      <p className="type-body mt-3 max-w-[32rem]">
        Everything the studio makes is here and everything is free. Print at 100% on A4 or US
        Letter, or save a wallpaper to your phone. No signup, no checkout.
      </p>

      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12">
        {images.map((item) => (
          <li key={item.id}>
            <Link href={`/p/${item.slug}`} className="group block">
              <ArtPlate image={item} ratio="4/5" className="transition-opacity group-hover:opacity-90" />
              <div className="mt-3 flex items-baseline justify-between gap-3">
                <h2 className="type-h3">{item.title}</h2>
                <p className="type-label type-label-red">Free</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <p className="type-meta mt-12 border-t border-ink/10 pt-5">
        Personal use only. Print as many copies as you like, but please don&apos;t resell the files
        or put them up on another site.{" "}
        <Link href="/license" className="ink-link text-ink">
          Read the licence
        </Link>
        .
      </p>
    </div>
  );
}
