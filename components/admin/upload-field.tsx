"use client";

import { useId, useRef, useState } from "react";
import { requestUploadTicket } from "@/app/admin/upload-actions";
import { supabaseBrowser } from "@/lib/supabase-browser";

/**
 * A file field that works on a phone.
 *
 * It never posts the file itself to the server. It asks for a signed ticket,
 * puts the file straight into Supabase storage, then leaves only the object
 * path in a hidden input for the form to save.
 *
 * Nothing here throws: a refused ticket or a failed upload becomes a sentence
 * under the field, and the form keeps the path it already had.
 */
export function UploadField({
  label,
  folder,
  targetName,
  accept = "image/*,application/pdf",
  hint,
  defaultValue = "",
}: {
  label: string;
  folder: "files" | "previews" | "picks";
  targetName: string;
  accept?: string;
  hint?: string;
  defaultValue?: string;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(defaultValue);
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function pick(file: File) {
    setState("working");
    setMessage("Asking storage for a ticket…");

    let ticket: Awaited<ReturnType<typeof requestUploadTicket>>;
    try {
      ticket = await requestUploadTicket({ folder, name: file.name, size: file.size });
    } catch {
      setState("error");
      setMessage("The ticket was not given out. Check the connection, then try again.");
      return;
    }

    if (!ticket.ok) {
      setState("error");
      setMessage(ticket.error);
      return;
    }

    const sb = supabaseBrowser();
    if (!sb) {
      setState("error");
      setMessage("Supabase is not connected in this browser.");
      return;
    }

    setMessage("Sending the file to storage…");
    try {
      const { error } = await sb.storage
        .from("public")
        .uploadToSignedUrl(ticket.path, ticket.token, file, {
          contentType: file.type || "application/octet-stream",
          cacheControl: "31536000",
        });

      if (error) {
        setState("error");
        setMessage(`The file did not arrive: ${error.message}`);
        return;
      }
    } catch {
      setState("error");
      setMessage("The file did not arrive. Check the connection, then try again.");
      return;
    }

    setPath(ticket.path);
    setState("done");
    setMessage("In storage. Press Save under the form to keep it.");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="block">
      <label htmlFor={inputId} className="font-heading text-[12px] tracking-[0.04em] text-ink/65">
        {label}
      </label>

      <input type="hidden" name={targetName} value={path} />

      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void pick(file);
        }}
        className="mt-1.5 w-full rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3 py-2.5 text-[13px] file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1.5 file:font-heading file:text-[12px] file:text-paper focus:border-red focus:outline-none"
      />

      {hint && <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink/50">{hint}</p>}

      {state !== "idle" && (
        <p
          role="status"
          className={`mt-1.5 break-all text-[11.5px] leading-relaxed ${
            state === "error" ? "text-red" : "text-ink/65"
          }`}
        >
          {message}
        </p>
      )}

      {path && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-mist px-2.5 py-1 text-[11px] break-all text-ink/60">
            {path}
          </span>
          <button
            type="button"
            onClick={() => {
              setPath("");
              setState("idle");
              setMessage("");
            }}
            className="min-h-8 rounded-full border border-red/25 px-2.5 text-[11px] text-red"
          >
            Remove file
          </button>
        </div>
      )}
    </div>
  );
}
