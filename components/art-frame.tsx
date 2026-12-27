import { SleepingCat } from "./ink/sleeping-cat";

/**
 * Placeholder artwork. Until real scans are uploaded, every card shows a
 * framed blank sheet with a faint line drawing — never stock photos.
 */
export function ArtFrame({
  label,
  tone = "blush",
  ratio = "4/5",
  interactive = false,
}: {
  label?: string;
  tone?: "blush" | "paper" | "ink";
  ratio?: "4/5" | "1/1" | "9/16" | "16/9";
  interactive?: boolean;
}) {
  const aspect =
    ratio === "1/1" ? "aspect-square" : ratio === "9/16" ? "aspect-[9/16]" : ratio === "16/9" ? "aspect-video" : "aspect-[4/5]";
  const bg = tone === "blush" ? "bg-blush/45" : tone === "ink" ? "bg-ink" : "bg-paper";
  const stroke = tone === "ink" ? "text-paper/80" : "text-ink/35";

  return (
    <div
      className={`relative overflow-hidden rounded-[6px] border border-ink/10 ${bg} ${aspect}`}
      aria-hidden={!label}
    >
      {/* a single ruled line, like a sheet on a desk */}
      <div className="absolute inset-x-4 top-4 h-px bg-ink/10" />
      <div className="absolute inset-0 flex items-center justify-center">
        {interactive ? (
          <SleepingCat className={`w-1/2 ${stroke}`} />
        ) : (
          <svg viewBox="0 0 120 120" className={`w-1/2 ${stroke}`} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path d="M22 78c8-6 12-16 10-26-1.4-7.6 2.4-15 9.6-18.4" />
            <path d="M41.6 33.6c3-1.4 6.4-1.6 9.6-.6 4.6 1.4 8.4 4.8 10.4 9.2 1.4 3 3.8 5.4 6.8 6.8 6.2 2.8 10.2 9 10.2 15.8 0 3.6-1 7-2.8 10" />
            <path d="M75.8 74.8c4.6 1.4 8.6 4.6 11 9" opacity=".5" />
            <circle cx="60" cy="46" r="1.2" fill="currentColor" stroke="none" />
            <circle cx="52" cy="46" r="1.2" fill="currentColor" stroke="none" />
            <path d="M54.5 52c1.6 1.4 3.4 1.4 5 0" opacity=".7" />
          </svg>
        )}
      </div>
      {label && (
        <span className="absolute bottom-3 left-3 font-heading text-[9px] tracking-[0.18em] text-ink/40 uppercase">
          {label}
        </span>
      )}
    </div>
  );
}
