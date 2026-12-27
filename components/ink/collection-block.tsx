import Link from "next/link";
import { ArtPlate } from "./art-plate";
import type { ArtworkImage } from "@/lib/studio";

/**
 * One set, as a cream block: two plates, a count, a name, one line.
 * The whole block is the link, so nothing inside it needs to be.
 */
export function CollectionBlock({
  href,
  title,
  note,
  count,
  plates,
}: {
  href: string;
  title: string;
  note?: string | null;
  count: number;
  plates: ArtworkImage[];
}) {
  return (
    <li>
      <Link
        href={href}
        className="group block h-full rounded-[2px] bg-cream p-5 transition-colors hover:bg-[#f0e3d6] sm:p-7"
      >
        <div className="flex items-baseline justify-between gap-3">
          <p className="type-label text-ink/80">Collection</p>
          <p className="type-label text-ink/80">
            {count} {count === 1 ? "page" : "pages"}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
          {plates.slice(0, 2).map((plate) => (
            <ArtPlate key={plate.id} image={plate} ratio="4/5" />
          ))}
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-3">
          <h3 className="type-h3">{title}</h3>
          <span aria-hidden className="type-label type-label-red">
            View
          </span>
        </div>

        {note && <p className="type-meta mt-1 text-ink">{note}</p>}
      </Link>
    </li>
  );
}
