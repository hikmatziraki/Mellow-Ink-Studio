import Link from "next/link";
import { SleepingCat } from "@/components/ink/sleeping-cat";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-5 py-24 text-center">
      <SleepingCat className="h-24 w-24 text-ink/70" />
      <h1 className="mt-6 font-heading text-[24px]">The cat ate this page</h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">
        Or it was never here. Either way, there are free pages waiting.
      </p>
      <Link
        href="/freebies"
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-red px-5 font-heading text-[11px] tracking-[0.12em] text-paper uppercase"
      >
        Freebies
      </Link>
    </div>
  );
}
