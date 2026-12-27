"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { track } from "@/lib/track";

/**
 * Tear-off calendar. The top page is "today": drag it sideways (or tap the
 * tab) and it peels away with a paper wobble, revealing the free January 2027
 * printable underneath. Both pages share the same layout, so the pad never
 * jumps when a page is torn.
 */

export type CalendarPageData = {
  month: string;
  year: string;
  day: string;
  weekday: string;
  note: string;
};

const UNDER: CalendarPageData = {
  month: "January",
  year: "2027",
  day: "01",
  weekday: "Friday",
  note: "a fresh page",
};

export function TearOffCalendar({
  today,
  downloadHref,
}: {
  today: CalendarPageData;
  downloadHref: string;
}) {
  const reduce = useReducedMotion();
  const [torn, setTorn] = useState(false);

  function tear(kind: "tap" | "drag") {
    if (torn) return;
    setTorn(true);
    track({ type: "download", slug: "january-2027", meta: { method: kind } });
  }

  return (
    <div className="relative w-full max-w-[290px] select-none">
      {/* shadow on the desk */}
      <div aria-hidden className="absolute -inset-x-3 -bottom-1 h-5 rounded-[50%] bg-ink/10 blur-md" />

      {/* the pad: January 2027 sits underneath, in normal flow so the height is stable */}
      <div className="relative rounded-[10px] border border-ink/12 bg-blush/50 p-1.5">
        <div className="relative overflow-hidden rounded-[7px] bg-paper">
          <CalendarPage page={UNDER} />
          <div className="border-t border-dashed border-ink/15 px-4 pt-2.5 pb-3">
            <p className="font-heading text-[10px] tracking-[0.18em] text-red uppercase">
              free download
            </p>
            <p className="mt-0.5 font-heading text-[14px] leading-snug">A year of small pages</p>
            <div className="mt-2.5 h-11">
              <AnimatePresence initial={false}>
                {torn && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduce ? 0 : 0.3, duration: 0.35 }}
                  >
                    <Link
                      href={downloadHref}
                      onClick={() =>
                        track({ type: "click", slug: "january-2027", meta: { where: "calendar" } })
                      }
                      className="inline-flex h-11 w-full items-center justify-center rounded-full bg-red px-4 font-heading text-[11.5px] tracking-[0.1em] text-paper uppercase transition-transform active:scale-[0.98]"
                    >
                      Take the PDF →
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* the top page: today, tears away */}
      <AnimatePresence>
        {!torn && (
          <motion.div
            className="absolute inset-1.5 cursor-grab active:cursor-grabbing"
            style={{ touchAction: "pan-y" }}
            drag={reduce ? false : true}
            dragElastic={0.5}
            dragSnapToOrigin
            dragMomentum={false}
            onDragEnd={(_, info) => {
              const flick = Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 450;
              if (flick) tear("drag");
            }}
            exit={
              reduce
                ? { opacity: 0 }
                : {
                    x: 210,
                    y: 120,
                    rotate: 16,
                    opacity: 0,
                    transition: { duration: 0.5, ease: [0.3, 0.85, 0.4, 1] },
                  }
            }
          >
            {/* Same structure as the page underneath, so both pages are the same height. */}
            <div className="relative overflow-hidden rounded-[7px] bg-paper shadow-[0_10px_24px_-10px_rgba(21,19,24,.35)]">
              <CalendarPage page={today} />
              <div className="border-t border-dashed border-ink/15 px-4 pt-2.5 pb-3">
                <p className="font-heading text-[10px] tracking-[0.18em] text-ink/45 uppercase">
                  today
                </p>
                <p className="mt-0.5 font-heading text-[14px] leading-snug text-ink/75">
                  Tear off → Jan 2027
                </p>
                <div className="mt-2.5 h-11">
                  <button
                    type="button"
                    onClick={() => tear("tap")}
                    className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-blush font-heading text-[11px] tracking-[0.1em] text-red uppercase transition-transform active:scale-[0.98]"
                    aria-label="Tear off the calendar page and reveal the free January 2027 download"
                  >
                    Tear the page
                    <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
                      <path d="M1.5 6h9M7 2.5 10.5 6 7 9.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CalendarPage({ page }: { page: CalendarPageData }) {
  return (
    <div className="px-4 pt-4 pb-2">
      <div className="flex items-baseline justify-between">
        <p className="font-heading text-[11px] tracking-[0.22em] text-red uppercase">{page.month}</p>
        <p className="font-heading text-[11px] tracking-[0.1em] text-ink/40">{page.year}</p>
      </div>
      <div className="mt-1 flex items-end gap-2">
        <span className="font-heading text-[62px] leading-[0.9] font-medium tabular-nums tracking-[-0.03em]">
          {page.day}
        </span>
        <span className="pb-1.5 font-heading text-[10px] leading-tight tracking-[0.14em] text-ink/45 uppercase">
          {page.weekday}
          <br />
          {page.note}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-[3px]">
        {Array.from({ length: 28 }).map((_, i) => (
          <span key={i} className={`h-[3px] rounded-full ${i === 8 ? "bg-red" : "bg-ink/12"}`} />
        ))}
      </div>
    </div>
  );
}
