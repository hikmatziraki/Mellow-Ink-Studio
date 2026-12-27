"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Miso — the studio cat, and the brand mark.
 *
 * Fifteen nodes, five strokes: back, tail, head with its two ears, one closed
 * eye, one nose. The same paths are exported as public/brand/logo-mark.svg and
 * as app/icon.svg, so the cat in the tab, the cat on the page and the cat on a
 * printed page are one drawing.
 *
 * He draws himself once, on first paint, and then stays still — a permanent
 * idle animation is a tell, not a personality. With reduced motion he simply
 * exists, fully drawn.
 */
export function SleepingCat({
  className = "",
  drawIn = true,
  label = "Miso the studio cat, asleep in one ink line",
}: {
  className?: string;
  drawIn?: boolean;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const live = drawIn && !reduce;

  const line = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 4.3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const draw = (delay: number, duration = 0.8) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0.3 },
    animate: { pathLength: 1, opacity: 1 },
    transition: {
      duration: reduce ? 0 : duration,
      delay: reduce ? 0 : delay,
      ease: [0.35, 0, 0.2, 1] as const,
    },
  });

  return (
    <svg
      viewBox="-6 -14 138 100"
      role="img"
      aria-label={label}
      className={className}
      style={{ overflow: "visible" }}
    >
      <motion.g>
        {/* back — the long line */}
        <motion.path d="M86 45C82 32 68 24 52 25 36 26 24 34 20 46" {...line} {...draw(0.05, 1.1)} />
        {/* tail, curling round to the front */}
        <motion.path
          d="M20 46c-10 2-14 12-6 16 6 3 12 0 13-4"
          {...line}
          {...draw(0.95, 0.55)}
        />
        {/* head, ears and chin in one closed stroke */}
        <motion.path
          d="M88 55C84 49 86 40 90 36L92 21l9 10c3-2 6-2 9 1l5-12 3 18c1 12-7 22-18 22-6 0-10-2-12-5z"
          {...line}
          {...draw(1.35, 0.9)}
        />
        {/* eye, closed */}
        <motion.path d="M94 45c2.2 2.2 4.6 2.2 6.8 0" {...line} strokeWidth={3.6} {...draw(2.15, 0.3)} />
        {/* nose */}
        <motion.path d="M102 51l2.2 1.8-2.2 1.6" {...line} strokeWidth={3} {...draw(2.3, 0.25)} />
      </motion.g>

      {/* two small z's, drawn in last and then left alone */}
      {live && (
        <motion.g
          fill="none"
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 0.8, delay: 2.5, ease: "easeOut" }}
        >
          <path d="M40 14h6l-6 6h6" />
          <path d="M52 3.5h4.6L52 8.1h4.6" strokeWidth={2.1} />
        </motion.g>
      )}
    </svg>
  );
}
