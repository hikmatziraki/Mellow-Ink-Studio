import type { CalendarDay } from "@/components/ink/tear-off-calendar";

/** Today's page, resolved on the server so the HTML never ships a stale date. */
export function todayPage(now = new Date()): CalendarDay & { note: string } {
  const note =
    now.getDate() === 1
      ? "a new month"
      : now.getDay() === 0 || now.getDay() === 6
        ? "a slow weekend"
        : "a slow day";

  return {
    month: now.toLocaleString("en-US", { month: "long" }),
    year: String(now.getFullYear()),
    day: String(now.getDate()).padStart(2, "0"),
    weekday: now.toLocaleString("en-US", { weekday: "long" }),
    note,
  };
}
