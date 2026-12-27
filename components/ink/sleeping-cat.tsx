"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Miso — the studio cat, and the brand mark.
 *
 * Drawn as one continuous ink line: back, cheek, chin, chest, tail, then the
 * features in a second pass. He draws himself once on first paint, then
 * breathes. With reduced motion he simply exists, fully drawn.
 */
export function SleepingCat({
  className = "",
  breathe = true,
  label = "Miso the studio cat, asleep in one ink line",
}: {
  className?: string;
  breathe?: boolean;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const live = breathe && !reduce;

  const line = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const draw = (delay: number, duration = 0.9) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0.35 },
    animate: { pathLength: 1, opacity: 1 },
    transition: {
      duration: reduce ? 0 : duration,
      delay: reduce ? 0 : delay,
      ease: [0.35, 0, 0.2, 1] as const,
    },
  });

  return (
    <svg
      viewBox="0 0 130 110"
      role="img"
      aria-label={label}
      className={className}
      style={{ overflow: "visible" }}
    >
      <motion.g
        animate={live ? { y: [0, -1.3, 0], scaleY: [1, 1.012, 1] } : undefined}
        transition={
          live
            ? { duration: 6, repeat: Infinity, ease: "easeInOut", times: [0, 0.5, 1] }
            : undefined
        }
        style={{ transformOrigin: "60px 96px" }}
      >
        {/* back, cheek and chin — the long line */}
        <motion.path
          d="M22 84C20 70.5 29.5 58.5 46 54.5c14-3.6 29-2.4 41 3 4.4 2 8 5 10.5 8.6"
          {...line}
          {...draw(0.05, 1.15)}
        />
        <motion.path
          d="M97.5 66c.6 6-2 11.5-7 14.5"
          {...line}
          {...draw(0.9, 0.5)}
        />
        {/* the underside */}
        <motion.path
          d="M22 84c12 7.2 30 10.6 48 10.2 16-.4 28-4.4 36.4-10.2"
          {...line}
          {...draw(1.05, 0.75)}
        />
        {/* tail, curling round to the front */}
        <motion.path
          d="M22 84c-9.5-1.4-15-9.6-11.4-18 2.4-5.6 9-8.4 14.2-6"
          {...line}
          {...draw(1.45, 0.7)}
        />
        {/* ears */}
        <motion.path d="M84.5 50.5 82.4 38.6l9.8 6.6" {...line} {...draw(1.25, 0.45)} />
        <motion.path d="M102.5 49.2l5.4-10.4 1.4 10.6" {...line} {...draw(1.35, 0.45)} />
        {/* eyes, closed */}
        <motion.path d="M89 61.6c1.7 1.8 3.7 1.8 5.5 0" {...line} strokeWidth={1.5} {...draw(1.9, 0.35)} />
        <motion.path d="M101.5 60.8c1.7 1.8 3.7 1.8 5.5 0" {...line} strokeWidth={1.5} {...draw(1.98, 0.35)} />
        {/* nose and mouth */}
        <motion.path d="M97.6 65.6l2.2 1.7-2.2 1.5" {...line} strokeWidth={1.3} {...draw(2.1, 0.3)} />
        <motion.path d="M99.8 68.8c.2 1.8 1.6 2.4 3.1 1.8" {...line} strokeWidth={1.2} {...draw(2.2, 0.3)} />
        {/* whiskers */}
        <motion.g opacity={0.5}>
          <motion.path d="M88.4 65.4l-7.2 1.4M88.8 68.4l-7.4 3.2" {...line} strokeWidth={1.1} {...draw(2.3, 0.3)} />
          <motion.path d="M108.4 64.2l7 1.2M107.8 67.2l7 2.8" {...line} strokeWidth={1.1} {...draw(2.35, 0.3)} />
        </motion.g>
        {/* one paw tucked under the chin */}
        <motion.path
          d="M83 82.4c4.2 2.4 9.2 2.6 13.4.6"
          {...line}
          strokeWidth={1.5}
          opacity={0.55}
          {...draw(2.45, 0.35)}
        />
      </motion.g>

      {/* zzz — small, slow, only when motion is allowed */}
      {live && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, delay: 2.8, times: [0, 0.4, 1], ease: "easeInOut" }}
          fill="currentColor"
          fontFamily="Jost, sans-serif"
        >
          <text x="112" y="34" fontSize="9">z</text>
          <text x="119" y="24" fontSize="6.5" opacity={0.65}>z</text>
        </motion.g>
      )}
    </svg>
  );
}
