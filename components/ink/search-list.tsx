"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArtPlate } from "./art-plate";
import type { ArtworkImage } from "@/lib/studio";

/**
 * Search over the catalogue the server already has. No index, no request,
 * no spinner: seven pages and two collections fit in memory several times over.
 */
export function SearchList({ images }: { images: ArtworkImage[] }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return images;
    return images.filter((image) =>
      [image.title, image.description ?? "", image.slug, ...(image.tags ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [images, query]);

  return (
    <div>
      <label htmlFor="search" className="sr-only">
        Search the free pages
      </label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Calendar, tracker, wallpaper"
        autoComplete="off"
        className="min-h-12 w-full rounded-full border border-[color:var(--line)] bg-card px-5 font-heading text-[1.15rem] text-ink placeholder:text-muted focus:border-red focus:outline-none"
      />

      <p className="type-meta mt-3" role="status">
        {results.length === 0
          ? "Nothing matches that yet."
          : `${results.length} ${results.length === 1 ? "page" : "pages"}`}
      </p>

      {results.length > 0 && (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12">
          {results.map((item) => (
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
      )}
    </div>
  );
}
