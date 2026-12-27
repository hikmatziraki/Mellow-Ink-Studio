import Link from "next/link";
import { SleepingCat } from "@/components/ink/sleeping-cat";
import { ArrowMark } from "@/components/ink/marks";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[62vh] max-w-lg flex-col items-start justify-center py-16">
      <p className="type-label">Error 404</p>

      <SleepingCat className="mt-6 h-24 w-32 rotate-[-2deg] text-ink/75" />

      <h1 className="type-h1 mt-2">The cat ate this page</h1>
      <p className="type-body mt-3 max-w-sm">
        Or it was never here. Either way, there are pages waiting that don&apos;t bite.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href="/freebies" className="btn btn-red">
          Free pages
          <ArrowMark className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/"
          className="ink-link font-heading text-[0.68rem] tracking-[0.14em] text-ink/65 uppercase"
        >
          Back to the desk
        </Link>
      </div>
    </div>
  );
}
