"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * The mascot. One continuous ink line draws itself on first load,
 * then the line "breathes" very gently. Static when reduced motion is on.
 */
export function SleepingCat({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();

  // The cat is drawn as a few connected segments so the stroke chase reads
  // as one hand-drawn line: body outline → tail → ear → face → whiskers.
  const body =
    "M18 74c-1.6-10.4 5.4-19.6 16-22.2 2.1-.5 4.2-.7 6.3-.7 3.6 0 7 .7 10 2 1.1.5 2.6.4 3.6-.3l3.6-2.5c1.1-.8 2.5-.3 2.6 1l.5 5.2c.1 1.1.8 2 1.8 2.5 2.4 1.2 4.6 2.8 6.5 4.7 6.6 6.6 9 16.1 6.2 24.9";
  const tail =
    "M18 74c-6.2 1.4-11 6.4-12.4 12.6-1.2 5.8.6 11.7 4.7 16 3.2 3.3 7.5 5.2 12 5.3";
  const face =
    "M44 58.5c.9-2.4 3.1-4 5.6-4.1M60 54.4c2.5.1 4.7 1.7 5.6 4.1";
  const whiskerL = "M39 62.5l-6.5 1.5M39.5 66l-6.8 3.4";
  const whiskerR = "M65 62.5l6.5 1.5M64.5 66l6.8 3.4";
  const paw = "M52 76.5c1.6 0 3 .3 4.4.9";

  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      viewBox="0 0 120 110"
      role="img"
      aria-label="A sleeping line-art cat drawn in one ink line"
      className={className}
      style={{ overflow: "visible" }}
    >
      <motion.g
        animate={reduce ? undefined : { y: [0, -1.6, 0] }}
        transition={
          reduce
            ? undefined
            : { duration: 5.6, repeat: Infinity, ease: "easeInOut", times: [0, 0.5, 1] }
        }
      >
        <motion.path
          d={body}
          {...common}
          initial={reduce ? false : { pathLength: 0, opacity: 0.2 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
        />
        <motion.path
          d={tail}
          {...common}
          initial={reduce ? false : { pathLength: 0, opacity: 0.2 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.25, ease: [0.4, 0, 0.2, 1] }}
        />
        <motion.path
          d={face}
          {...common}
          strokeWidth={1.5}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.7, delay: 1.75, ease: "easeOut" }}
        />
        <motion.path
          d={whiskerL}
          {...common}
          strokeWidth={1.2}
          opacity={0.55}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.55 }}
          transition={{ duration: 0.5, delay: 2.2, ease: "easeOut" }}
        />
        <motion.path
          d={whiskerR}
          {...common}
          strokeWidth={1.2}
          opacity={0.55}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.55 }}
          transition={{ duration: 0.5, delay: 2.3, ease: "easeOut" }}
        />
        <motion.path
          d={paw}
          {...common}
          strokeWidth={1.4}
          opacity={0.45}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.45 }}
          transition={{ duration: 0.4, delay: 2.55, ease: "easeOut" }}
        />
      </motion.g>

      {/* zzz — tiny, slow, and only after the line has finished */}
      {!reduce && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.8, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, delay: 3, ease: "easeInOut", times: [0, 0.35, 1] }}
        >
          <text x="86" y="34" fontSize="9" fill="currentColor" fontFamily="Jost, sans-serif">
            z
          </text>
          <text x="94" y="24" fontSize="7" fill="currentColor" fontFamily="Jost, sans-serif" opacity={0.7}>
            z
          </text>
        </motion.g>
      )}
    </svg>
  );
}
