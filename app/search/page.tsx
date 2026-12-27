import type { Metadata } from "next";
import { SearchList } from "@/components/ink/search-list";
import { getImages } from "@/lib/studio";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Search",
  description: "Find a page: calendars, trackers, planners, prints, stickers and wallpapers.",
  alternates: { canonical: "/search" },
  robots: { index: false },
};

export default async function SearchPage() {
  const images = await getImages();

  return (
    <div className="wrap py-10 sm:py-16">
      <h1 className="type-h1">Search</h1>
      <p className="type-body mt-3 max-w-[28rem]">
        Seven pages so far. Type a word, or scroll them all.
      </p>

      <div className="mt-8">
        <SearchList images={images} />
      </div>
    </div>
  );
}
