"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CatMark } from "./marks";
import { track } from "@/lib/track";

/**
 * The signature card: a January 2027 sheet with a perforated foot.
 *
 * Pull the foot sideways, or press it, and it peels away to show the download.
 * The page itself is a link from the first paint, so no animation can stand
 * between a visitor and the file. Reduced motion gets the same reveal without
 * the travel.
 */
export function TearOffCard({ plate, href = "/p/january-2027" }: { plate: string; href?: string }) {
  const reduce = useReducedMotion();
  const [torn, setTorn] = useState(false);

  function tear() {
    if (torn) return;
    setTorn(true);
    track({ type: "download", slug: "january-2027", meta: { where: "calendar" } });
  }

  return (
    <div className="relative w-full max-w-[23.5rem]">
      <div
        aria-hidden
        className="absolute inset-x-4 top-7 bottom-0 -z-10 rounded-[var(--radius-block)] bg-ink/[0.09] blur-2xl"
      />

      <div className="relative rounded-[var(--radius-block)] bg-card p-4 shadow-[var(--shadow-panel)] ring-1 ring-[color:var(--line-soft)] sm:p-5">
        <div className="flex items-baseline justify-between">
          <p className="type-label">January 2027</p>
          <p className="type-label type-label-red">Free</p>
        </div>

        <p className="mt-3 flex items-baseline gap-3">
          <span className="font-heading text-[4rem] leading-[0.8] font-medium tabular-nums">01</span>
          <span className="type-label">Friday</span>
        </p>

        <div className="hairline mt-4" />

        <Link href={href} className="block pt-4" aria-label="January 2027, open the page">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plate}
            alt="The January 2027 calendar sheet"
            width={1000}
            height={1414}
            className="w-full rounded-[var(--radius-block)] ring-1 ring-[color:var(--line-soft)]"
            loading="eager"
            decoding="async"
          />
        </Link>

        {/* the perforation: pull it, press it, or tab to it */}
        <AnimatePresence initial={false} mode="wait">
          {torn ? (
            <motion.div
              key="open"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.28 }}
              className="mt-4"
            >
              <a
                href="/files/january-2027.pdf"
                download="january-2027.pdf"
                className="btn btn-red w-full"
                onClick={() => track({ type: "download", slug: "january-2027", meta: { from: "calendar" } })}
              >
                Download PDF
              </a>
              <p className="type-meta mt-2 text-center">A4 and US Letter in one file.</p>
            </motion.div>
          ) : (
            <motion.div
              key="sealed"
              drag={reduce ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              dragMomentum={false}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 56 || Math.abs(info.velocity.x) > 380) tear();
              }}
              className="rule-dashed mt-4 flex cursor-grab items-center justify-between pt-3 active:cursor-grabbing"
              style={{ touchAction: "pan-y" }}
            >
              <button type="button" onClick={tear} className="type-label text-left">
                Tear here
              </button>
              <CatMark className="h-6 w-9 text-ink/70" />
            </motion.div>
          )}
        </AnimatePresence>

        <span className="sr-only" aria-live="polite">
          {torn ? "The January 2027 download is now on the card." : ""}
        </span>
      </div>
    </div>
  );
}
