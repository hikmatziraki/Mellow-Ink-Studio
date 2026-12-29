import Link from "next/link";
import { ArtPlate } from "./art-plate";
import type { ArtworkImage } from "@/lib/studio";

/**
 * One set, as a soft panel: two plates, a count, a name, one line.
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
        className="group flex h-full flex-col rounded-[var(--radius-block)] bg-mist p-[var(--pad-block)] shadow-[var(--shadow-panel)] transition-transform duration-300 hover:-translate-y-0.5"
      >
        <div className="flex items-baseline justify-between gap-3">
          <p className="type-label">Collection</p>
          <p className="type-label">
            {count} {count === 1 ? "page" : "pages"}
          </p>
        </div>

        <div className="mt-[var(--gap-block)] grid grid-cols-2 gap-3">
          {plates.slice(0, 2).map((plate) => (
            <ArtPlate key={plate.id} image={plate} ratio="4/5" />
          ))}
        </div>

        <div className="mt-auto flex items-baseline justify-between gap-3 pt-[var(--gap-block)]">
          <h3 className="type-h3">{title}</h3>
          <span className="type-label type-label-red">View</span>
        </div>

        {note && <p className="type-meta mt-1 text-ink/80">{note}</p>}
      </Link>
    </li>
  );
}
