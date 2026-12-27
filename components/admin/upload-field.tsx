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
    setMessage("بلیت آپلود گرفته می‌شود…");

    const ticket = await requestUploadTicket({ folder, name: file.name, size: file.size });
    if (!ticket.ok) {
      setState("error");
      setMessage(ticket.error);
      return;
    }

    const sb = supabaseBrowser();
    if (!sb) {
      setState("error");
      setMessage("Supabase در مرورگر وصل نیست.");
      return;
    }

    setMessage("فایل به فضای ذخیره‌سازی می‌رود…");
    const { error } = await sb.storage
      .from("public")
      .uploadToSignedUrl(ticket.path, ticket.token, file, {
        contentType: file.type || "application/octet-stream",
        cacheControl: "31536000",
      });

    if (error) {
      setState("error");
      setMessage(`آپلود نشد: ${error.message}`);
      return;
    }

    setPath(ticket.path);
    setState("done");
    setMessage(`رفت: ${ticket.path}`);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="block">
      <label htmlFor={inputId} className="font-heading text-[11px] tracking-[0.06em] text-ink/70">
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
        className="mt-1 w-full rounded-lg border border-ink/20 bg-paper px-2 py-2 text-[12.5px] file:mr-2 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1.5 file:font-heading file:text-[11px] file:text-paper focus:border-red focus:outline-none"
      />

      {hint && <p className="mt-1 text-[10.5px] leading-relaxed text-ink/60">{hint}</p>}

      {state !== "idle" && (
        <p
          role="status"
          className={`mt-1 break-all text-[10.5px] leading-relaxed ${
            state === "error" ? "text-red" : "text-ink/70"
          }`}
        >
          {message}
        </p>
      )}

      {path && state !== "done" && (
        <p className="mt-1 break-all text-[10.5px] text-ink/60">فایل فعلی: {path}</p>
      )}

      {path && (
        <button
          type="button"
          onClick={() => {
            setPath("");
            setState("idle");
          }}
          className="mt-1.5 min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px]"
        >
          برداشتن فایل
        </button>
      )}
    </div>
  );
}
