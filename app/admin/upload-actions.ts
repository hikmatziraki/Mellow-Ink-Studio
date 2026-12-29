"use server";

import { supabaseAuth } from "@/lib/supabase-auth";

/**
 * Uploads from the phone, straight to storage.
 *
 * A phone photo or a print ready PDF is far bigger than a form post is allowed
 * to carry, so the browser never sends the file to this server. It asks for a
 * short lived ticket, then puts the file itself into the `public` bucket. The
 * database only ever sees the object path.
 *
 * The ticket is signed with the signed in user's own token, so storage row
 * level security still decides who may write. Nothing here uses a service key.
 */

const MAX_BYTES = 25 * 1024 * 1024;

const FOLDERS: Record<string, string[]> = {
  files: ["pdf", "png", "jpg", "jpeg"],
  previews: ["png", "jpg", "jpeg", "webp"],
  picks: ["png", "jpg", "jpeg", "webp"],
};

export type UploadTicket =
  | { ok: true; path: string; token: string }
  | { ok: false; error: string };

function extensionOf(name: string) {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

/** Storage keys are plain: letters, numbers, dots and one dash in the middle. */
function safeName(name: string) {
  const ext = extensionOf(name);
  const stem = name
    .slice(0, ext ? name.lastIndexOf(".") : name.length)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${stem || "file"}${ext ? `.${ext}` : ""}`;
}

export async function requestUploadTicket(input: {
  folder: string;
  name: string;
  size: number;
}): Promise<UploadTicket> {
  const allowed = FOLDERS[input.folder];
  if (!allowed) return { ok: false, error: "That folder is not right." };

  const ext = extensionOf(input.name);
  if (!allowed.includes(ext)) {
    return { ok: false, error: `Only these file types: ${allowed.join(", ")}` };
  }
  if (!Number.isFinite(input.size) || input.size <= 0) {
    return { ok: false, error: "The file is empty." };
  }
  if (input.size > MAX_BYTES) {
    return { ok: false, error: "The file is larger than 25 MB." };
  }

  try {
    const sb = await supabaseAuth();
    if (!sb) return { ok: false, error: "Supabase is not connected." };
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) {
      return { ok: false, error: "Your sign in has run out. Sign in again, then send the file." };
    }

    const path = `${input.folder}/${Date.now()}-${safeName(input.name)}`;
    const { data, error } = await sb.storage.from("public").createSignedUploadUrl(path);
    if (error || !data) {
      return {
        ok: false,
        error: `The upload ticket was not created: ${error?.message ?? "no reason given"}`,
      };
    }

    // The token is the whole permission: it names one path, and it expires.
    return { ok: true, path: data.path ?? path, token: data.token };
  } catch {
    return { ok: false, error: "Storage did not answer. Check the connection, then try again." };
  }
}
