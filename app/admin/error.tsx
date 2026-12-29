"use client";

/**
 * The last net under the panel.
 *
 * Something on the server can still go wrong that no action caught. Before
 * this, that meant the generic error page with a digest and nothing else. Now
 * the panel says what happened, in plain words, and offers one button back.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div dir="ltr" className="mx-auto w-full max-w-lg px-4 pt-10 pb-24 sm:px-8">
      <p className="type-label type-label-red">The panel</p>
      <h1 className="type-h1 mt-2">That did not go through</h1>

      <div className="panel mt-4 text-[13.5px] leading-relaxed text-ink/75">
        <p>
          Something on the server stopped while the page was loading. Nothing is half saved: a write
          either finished or it did not.
        </p>
        <p className="mt-3">
          Press the button to load the panel again. If it happens twice, send the code below with a
          message and it can be looked up in the logs.
        </p>
        {error.digest && (
          <p className="mt-3 rounded-full bg-mist px-3 py-1.5 font-heading text-[12px] text-ink/60">
            Code: {error.digest}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={reset}
        className="btn btn-ink mt-[var(--gap-block)]"
      >
        Load the panel again
      </button>
    </div>
  );
}
