"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowMark, StarMark } from "./marks";
import { track } from "@/lib/track";

export type CalendarDay = {
  month: string;
  year: string;
  day: string;
  weekday: string;
};

/**
 * A paper tear-off pad, not a card.
 *
 * Cardboard back, three sheets showing at the edge, two wire rings, and a
 * perforated tab. Pull the sheet sideways (or press the tab) and it peels
 * away to the January 2027 page underneath. The download link below is live
 * from the first paint — nothing here can delay it.
 */
export function TearOffCalendar({
  today,
  freebieHref,
  className = "",
}: {
  today: CalendarDay;
  freebieHref: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [torn, setTorn] = useState(false);

  function tear(how: "tap" | "drag") {
    if (torn) return;
    setTorn(true);
    track({ type: "download", slug: "january-2027", meta: { how } });
  }

  return (
    <div className={`relative w-full max-w-[19rem] select-none ${className}`}>
      {/* wall shadow */}
      <div
        aria-hidden
        className="absolute -inset-x-5 -bottom-3 h-6 rounded-[50%] bg-ink/10 blur-md"
      />

      {/* the pad, including its cardboard back */}
      <div className="relative rotate-[-1.1deg]">
        <div className="rounded-[6px] bg-cream p-2 shadow-[0_18px_36px_-24px_rgba(21,19,24,.55)] ring-1 ring-ink/10">
          <div className="relative overflow-hidden rounded-[3px] bg-paper">
            {/* the January page, always underneath */}
            <Sheet day={january} foot="free edition" torn={torn} />
            <div className="px-4 pt-1 pb-4">
              <div className="rule-dashed mb-3" />
              <p className="type-label type-label-red">free download</p>
              <p className="type-h3 mt-1">A year of small pages</p>
              <p className="type-meta mt-1">Twelve undated prints. A4 &amp; US Letter.</p>

              <div className="mt-3 h-11">
                <AnimatePresence initial={false}>
                  {torn && (
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduce ? 0 : 0.28, duration: 0.32 }}
                    >
                      <Link
                        href={freebieHref}
                        className="btn btn-red w-full"
                        onClick={() =>
                          track({ type: "outbound_click", slug: "january-2027", meta: { where: "calendar" } })
                        }
                      >
                        Take the page
                        <ArrowMark className="h-3.5 w-3.5" />
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* three sheets showing at the bottom edge, like a real pad */}
            <span aria-hidden className="absolute inset-x-3 bottom-0 h-px bg-ink/12" />
            <span aria-hidden className="absolute inset-x-5 bottom-[3px] h-px bg-ink/8" />
            <span aria-hidden className="absolute inset-x-7 bottom-[6px] h-px bg-ink/6" />
          </div>
        </div>

        {/* two wire rings at the top */}
        <span aria-hidden className="absolute -top-1.5 left-8 h-3 w-6 rounded-[50%] border border-ink/25 bg-transparent" />
        <span aria-hidden className="absolute -top-1.5 right-8 h-3 w-6 rounded-[50%] border border-ink/25 bg-transparent" />

        {/* today's sheet — this is the one that tears */}
        <AnimatePresence>
          {!torn && (
            <motion.div
              className="absolute inset-2 h-[calc(100%-1rem)] cursor-grab active:cursor-grabbing"
              style={{ touchAction: "pan-y" }}
              drag={reduce ? false : true}
              dragElastic={0.45}
              dragSnapToOrigin
              dragMomentum={false}
              onDragEnd={(_, info) => {
                const flick =
                  Math.abs(info.offset.x) > 64 ||
                  Math.abs(info.velocity.x) > 420 ||
                  info.offset.y > 120;
                if (flick) tear("drag");
              }}
              exit={
                reduce
                  ? { opacity: 0 }
                  : {
                      x: 190,
                      y: 130,
                      rotate: 13,
                      rotateX: -8,
                      opacity: 0,
                      transition: { duration: 0.5, ease: [0.3, 0.85, 0.35, 1] },
                    }
              }
            >
              {/* the sheet fills the pad, so nothing shows through before the tear */}
              <div className="flex h-full flex-col bg-paper shadow-[0_10px_22px_-14px_rgba(21,19,24,.6)]">
                <Sheet day={today} foot="today" />
                {/* the perforation and the tab you pull */}
                <div className="relative mt-auto">
                  <p className="px-4 pb-2 text-[0.66rem] leading-relaxed text-ink/45">
                    Behind this page: <span className="text-red">January 2027</span>, free.
                  </p>
                  <div className="rule-dashed" />
                  <div className="flex items-center justify-between px-4 pt-2 pb-3">
                    <span className="type-label">№ 01 · tear me off</span>
                    <button
                      type="button"
                      onClick={() => tear("tap")}
                      className="flex h-10 items-center gap-1.5 rounded-[6px] bg-blush px-3 font-heading text-[0.62rem] tracking-[0.14em] text-red uppercase transition-transform active:translate-y-px"
                      aria-label="Tear off today's page and reveal the free January 2027 download"
                    >
                      tear
                      <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
                        <path
                          d="M6.6 1.5 4 6h2.6L3.4 10.5 8.6 5.4H6.2z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.1"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* always available, even before the paper is touched */}
      <p className="mt-4 flex items-center gap-2 pl-1 text-[0.78rem] text-ink/50">
        <StarMark className="h-2.5 w-2.5 text-red/70" />
        <Link href={freebieHref} className="ink-link text-ink/70">
          or skip straight to the free page
        </Link>
      </p>

      <span className="sr-only" aria-live="polite">
        {torn ? "Page torn off. The free January 2027 download is now visible." : ""}
      </span>
    </div>
  );
}

const january: CalendarDay = { month: "January", year: "2027", day: "01", weekday: "Friday" };

function Sheet({ day, foot, torn = false }: { day: CalendarDay; foot: string; torn?: boolean }) {
  return (
    <div className="relative px-4 pt-4 pb-2">
      <div className="flex items-baseline justify-between">
        <span className="font-heading text-[0.66rem] tracking-[0.22em] text-red uppercase">
          {day.month}
        </span>
        <span className="font-heading text-[0.62rem] tracking-[0.14em] text-ink/35">
          {day.year}
        </span>
      </div>

      <div className="mt-1.5 flex items-end justify-between gap-2">
        <span className="font-heading text-[3.6rem] leading-[0.82] font-medium tracking-[-0.04em] tabular-nums">
          {day.day}
        </span>
        <div className="pb-1 text-right">
          <p className="font-heading text-[0.62rem] tracking-[0.16em] text-ink/55 uppercase">
            {day.weekday}
          </p>
          <p className="mt-0.5 font-heading text-[0.58rem] tracking-[0.14em] text-ink/30 uppercase">
            {foot}
          </p>
        </div>
      </div>

      {/* a month of marks, as a printer would rule them */}
      <div className="mt-3 grid grid-cols-7 gap-[3px]" aria-hidden>
        {Array.from({ length: 35 }).map((_, i) => (
          <span
            key={i}
            className={`h-[2px] rounded-full ${i === 4 ? "bg-red/70" : "bg-ink/12"} ${
              torn ? "" : i > 20 ? "bg-ink/8" : ""
            }`}
          />
        ))}
      </div>
    </div>
  );
}
