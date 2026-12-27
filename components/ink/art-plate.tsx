import { SleepingCat } from "./sleeping-cat";
import type { ArtworkImage, Study } from "@/lib/studio";

/**
 * The artwork plate.
 *
 * When a real scan exists we show it, full width, no frame. Until then each
 * item gets a drawing of its own kind — a ruled calendar, a grid, a blanket
 * of lines — so the page never shows a grey box or a stock photo.
 */
export function ArtPlate({
  image,
  ratio = "4/5",
  className = "",
  priority = false,
}: {
  image: ArtworkImage;
  ratio?: "4/5" | "1/1" | "3/4" | "16/9" | "9/16";
  className?: string;
  priority?: boolean;
}) {
  const aspect =
    ratio === "1/1"
      ? "aspect-square"
      : ratio === "3/4"
        ? "aspect-[3/4]"
        : ratio === "16/9"
          ? "aspect-video"
          : ratio === "9/16"
            ? "aspect-[9/16]"
            : "aspect-[4/5]";

  if (image.preview_path) {
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const src = base ? `${base}/storage/v1/object/public/public/${image.preview_path}` : null;
    if (src) {
      // eslint-disable-next-line @next/next/no-img-element
      return (
        <img
          src={src}
          alt={image.alt_text}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={`plate ${aspect} object-cover ${className}`}
        />
      );
    }
  }

  return (
    <div className={`plate ${aspect} relative ${className}`} role="img" aria-label={image.alt_text}>
      <StudyDrawing study={image.study} />
    </div>
  );
}

function StudyDrawing({ study }: { study: Study }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-4 text-ink/45">
      {study === "calendar" && (
        <svg viewBox="0 0 120 150" className="h-full w-full" fill="none" stroke="currentColor" aria-hidden>
          <rect x="8" y="10" width="104" height="130" strokeWidth="1.1" opacity=".55" />
          <path d="M8 30h104" strokeWidth="1.1" opacity=".55" />
          <path d="M18 20h10M34 20h10M50 20h14" strokeWidth="1.3" />
          <text x="18" y="66" fontSize="26" fontFamily="Jost, sans-serif" fill="currentColor" stroke="none" opacity=".75">
            JAN
          </text>
          <path d="M18 82h84M18 96h84M18 110h84M18 124h56" strokeWidth=".9" opacity=".35" />
          <path d="M30 76v54M52 76v54M74 76v54" strokeWidth=".9" opacity=".2" />
        </svg>
      )}

      {study === "tracker" && (
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" stroke="currentColor" aria-hidden>
          <rect x="10" y="10" width="100" height="100" strokeWidth="1.1" opacity=".5" />
          {Array.from({ length: 5 }).map((_, r) =>
            Array.from({ length: 7 }).map((__, c) => (
              <circle
                key={`${r}-${c}`}
                cx={22 + c * 12.5}
                cy={24 + r * 12.5}
                r="2.6"
                strokeWidth=".9"
                opacity={r === 0 && c < 4 ? 0.85 : 0.35}
              />
            )),
          )}
          <path d="M20 104c9-3 18-3 27 0" strokeWidth=".9" opacity=".4" />
        </svg>
      )}

      {study === "wallpaper" && (
        <svg viewBox="0 0 90 160" className="h-full w-auto" fill="none" stroke="currentColor" aria-hidden>
          <rect x="4" y="4" width="82" height="152" rx="8" strokeWidth="1" opacity=".4" />
          <path d="M10 108c14-16 30-22 44-16s22 2 26-6" strokeWidth="1.3" opacity=".7" />
          <path d="M14 124c16-10 30-12 44-6" strokeWidth="1.1" opacity=".35" />
          <circle cx="45" cy="52" r="1.6" fill="currentColor" stroke="none" opacity=".6" />
        </svg>
      )}

      {study === "print" && (
        <svg viewBox="0 0 130 120" className="h-full w-full" fill="none" stroke="currentColor" aria-hidden>
          <rect x="6" y="14" width="62" height="86" strokeWidth="1" opacity=".45" />
          <rect x="40" y="24" width="62" height="86" strokeWidth="1" opacity=".55" transform="rotate(4 71 67)" />
          <path d="M14 88c10-8 14-20 12-32" strokeWidth="1.2" opacity=".7" />
          <path d="M64 96c8-6 12-16 10-26-1.4-7 2-14 9-17" strokeWidth="1.2" opacity=".6" />
        </svg>
      )}

      {study === "sticker" && (
        <svg viewBox="0 0 130 120" className="h-full w-full" fill="none" stroke="currentColor" aria-hidden>
          {Array.from({ length: 12 }).map((_, i) => {
            const x = 14 + (i % 4) * 28;
            const y = 18 + Math.floor(i / 4) * 32;
            return <circle key={i} cx={x} cy={y} r="9.5" strokeWidth=".9" opacity={i % 3 === 0 ? 0.75 : 0.4} />;
          })}
          <path d="M36 82c2-4 6-5 9-3M76 52c2-3 5-3 7 0" strokeWidth="1.1" opacity=".5" />
        </svg>
      )}

      {study === "calendar" || study === "tracker" ? null : null}
    </div>
  );
}

/** A wide, quiet plate used for the collection strip. */
export function CatPlate({ className = "", tone = "text-ink/40" }: { className?: string; tone?: string }) {
  return (
    <div className={`plate aspect-[4/5] relative ${className}`} aria-hidden>
      <div className={`absolute inset-0 flex items-center justify-center p-6 ${tone}`}>
        <SleepingCat className="w-4/5" breathe={false} />
      </div>
    </div>
  );
}
