import Link from "next/link";
import { CatMark } from "@/components/ink/marks";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[60vh] max-w-lg flex-col items-start justify-center py-16">
      <p className="type-label">Page 404</p>

      <CatMark className="mt-6 h-16 w-24 text-ink/70" />

      <h1 className="type-h1 mt-4">This page is not here</h1>
      <p className="type-body mt-3 max-w-sm">
        The cat may have slept on it. Everything the studio makes is free and still up.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href="/freebies" className="btn btn-red">
          See the free pages
        </Link>
        <Link href="/" className="ink-link text-ink">
          Back to the desk
        </Link>
      </div>
    </div>
  );
}
