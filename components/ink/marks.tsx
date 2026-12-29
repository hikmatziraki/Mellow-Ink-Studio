/**
 * The studio's small marks. One stroke weight, one hand, used sparingly:
 * a star beside a section number, a heart on the signup slip, an arrow
 * where the eye should go next. Never decoration for its own sake.
 */

type MarkProps = { className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function StarMark({ className = "" }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 2.9c.55 3.2 1.65 7.05 5.2 8.85-3.55 1.8-4.65 5.65-5.2 8.85-.55-3.2-1.65-7.05-5.2-8.85C10.35 9.95 11.45 6.1 12 2.9Z" />
    </svg>
  );
}

export function HeartMark({ className = "" }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 20.1s-6.7-4.2-8.3-8.5C2.3 8 4.3 5 7.4 5c2.1 0 3.5 1.3 4.6 2.9C13.1 6.3 14.5 5 16.6 5c3.1 0 5.1 3 3.7 6.6-1.6 4.3-8.3 8.5-8.3 8.5Z" />
    </svg>
  );
}

export function FlowerMark({ className = "" }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 12c-2.3-1-2.6-4.3-.9-5.6 1.7-1.3 4 .1 3.9 2.2-.1 2.1-1.7 3.2-3 3.4Z" />
      <path d="M12 12c1 2.3 4.3 2.6 5.6.9 1.3-1.7-.1-4-2.2-3.9-2.1.1-3.2 1.7-3.4 3Z" />
      <path d="M12 12c2.3 1 2.6 4.3.9 5.6-1.7 1.3-4-.1-3.9-2.2.1-2.1 1.7-3.2 3-3.4Z" />
      <path d="M12 12c-1-2.3-4.3-2.6-5.6-.9-1.3 1.7.1 4 2.2 3.9 2.1-.1 3.2-1.7 3.4-3Z" />
      <circle cx="12" cy="12" r="1.1" />
    </svg>
  );
}

export function ArrowMark({ className = "" }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M4 17.4c4.3.8 9.4-1.8 11.9-7.2" />
      <path d="m12.4 10.4 3.6-1.1.9 3.6" />
    </svg>
  );
}

export function SparkMark({ className = "" }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M9 3.8c.3 2.1 1.1 4.6 3.4 5.8-2.3 1.2-3.1 3.7-3.4 5.8-.3-2.1-1.1-4.6-3.4-5.8C7.9 8.4 8.7 5.9 9 3.8Z" />
      <circle cx="17.6" cy="15.4" r="1" />
    </svg>
  );
}

export function CatMark({ className = "" }: MarkProps) {
  return (
    // the same drawing as public/brand/logo-mark.svg, weighted for small sizes
    <svg viewBox="0 0 124 80" className={className} {...base} strokeWidth={6}>
      <path d="M86 45C82 32 68 24 52 25 36 26 24 34 20 46" />
      <path d="M20 46c-10 2-14 12-6 16 6 3 12 0 13-4" />
      <path d="M88 55C84 49 86 40 90 36L92 21l9 10c3-2 6-2 9 1l5-12 3 18c1 12-7 22-18 22-6 0-10-2-12-5z" />
      <path d="M94 45c2.2 2.2 4.6 2.2 6.8 0" strokeWidth={5} />
      <path d="M102 51l2.2 1.8-2.2 1.6" strokeWidth={4.2} />
    </svg>
  );
}

/** The cat's head on its own. At wordmark size the full body reads as a squiggle. */
export function CatHead({ className = "" }: MarkProps) {
  return (
    <svg viewBox="80 17 53 55" className={className} {...base} strokeWidth={6}>
      <path d="M88 55C84 49 86 40 90 36L92 21l9 10c3-2 6-2 9 1l5-12 3 18c1 12-7 22-18 22-6 0-10-2-12-5z" />
      <path d="M94 45c2.2 2.2 4.6 2.2 6.8 0" strokeWidth={5} />
      <path d="M102 51l2.2 1.8-2.2 1.6" strokeWidth={4.2} />
    </svg>
  );
}

export function PaperclipMark({ className = "" }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M15.8 7.2v8.5a3.6 3.6 0 0 1-7.2 0V6.4a2.3 2.3 0 0 1 4.6 0v8.6" />
    </svg>
  );
}

/* ── dividers ─────────────────────────────────────────────────────────── */

export function WaveDivider({ className = "" }: MarkProps) {
  return (
    <svg viewBox="0 0 96 10" className={className} preserveAspectRatio="none" aria-hidden>
      <path
        d="M1 6.4c11.6-5.8 24.6 5.4 36.2 0S61.8.6 73.4 6.4s16.4 1.4 20.6-1"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.1}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StarDivider({ className = "" }: MarkProps) {
  return (
    <div className={`flex items-center gap-3 text-ink/35 ${className}`} aria-hidden>
      <span className="hairline-soft flex-1" />
      <StarMark className="h-2.5 w-2.5" />
      <span className="hairline-soft flex-1" />
    </div>
  );
}

export function DotDivider({ className = "" }: MarkProps) {
  return (
    <div className={`flex items-center justify-center gap-1.5 text-ink/25 ${className}`} aria-hidden>
      <span className="h-1 w-1 rounded-full bg-current" />
      <span className="h-1 w-1 rounded-full bg-current" />
      <span className="h-1 w-1 rounded-full bg-current" />
    </div>
  );
}

/* a scrap of tape holding a sheet to the wall */
export function Tape({ className = "" }: MarkProps) {
  return <span aria-hidden className={`tape absolute h-5 w-16 ${className}`} />;
}
