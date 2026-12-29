"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase-auth";
import { why, type ActionResult } from "@/components/admin/form-state";
import type { Pick as PickRow } from "@/lib/database.types";

/**
 * Every action here answers with a sentence instead of throwing.
 *
 * Before this, a refused write or an expired session threw out of the action,
 * and the whole panel was replaced by the generic error page: nothing to read,
 * nothing to fix. Now the failure comes back as a message next to the button
 * that caused it, and the panel stays where it is.
 */

type Admin =
  | { ok: true; sb: NonNullable<Awaited<ReturnType<typeof supabaseAuth>>> }
  | { ok: false; message: string };

async function requireAdmin(): Promise<Admin> {
  const sb = await supabaseAuth();
  if (!sb) return { ok: false, message: "Supabase is not connected, so nothing was saved." };

  try {
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) {
      return {
        ok: false,
        message: "Your sign in has run out. Sign in again, then press save once more.",
      };
    }
  } catch {
    return { ok: false, message: "The sign in could not be checked. Try once more." };
  }

  return { ok: true, sb };
}

function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function bool(fd: FormData, key: string) {
  return fd.get(key) === "on" || fd.get(key) === "true";
}

function num(fd: FormData, key: string) {
  const n = Number(str(fd, key));
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const STUDIES = ["calendar", "tracker", "wallpaper", "print", "sticker"];
const CATEGORIES = ["planner", "frame", "supply", "other"];

type Supabase = NonNullable<Awaited<ReturnType<typeof supabaseAuth>>>;

/**
 * Which set a page sits in, and so which section of the site it shows up in.
 * A set chosen in the panel wins. With none chosen, the drawing decides: a
 * wallpaper belongs with the screens, everything else with the paper pages.
 */
async function setForStudy(sb: Supabase, study: string, chosen: string) {
  const { data } = await sb.from("collections").select("id,slug");
  const sets = data ?? [];
  if (chosen && sets.some((set) => set.id === chosen)) return chosen;
  const wanted = study === "wallpaper" ? "screens" : "paper";
  return sets.find((set) => set.slug === wanted)?.id ?? null;
}

/* ── signing in and out ───────────────────────────────────────────────── */

export async function signIn(_prev: string | null, formData: FormData): Promise<string | null> {
  const sb = await supabaseAuth();
  if (!sb) return "Supabase is not connected. Check the environment variables.";
  const email = str(formData, "email");
  const password = str(formData, "password");
  if (!email || !password) return "Email and password are required.";

  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return "That email or password is not right.";
  revalidatePath("/admin");
  redirect("/admin");
}

export async function signOut(_prev: ActionResult, _formData: FormData): Promise<ActionResult> {
  const sb = await supabaseAuth();
  await sb?.auth.signOut();
  revalidatePath("/admin");
  redirect("/admin");
}

/* ── pages (the images table) ─────────────────────────────────────────── */

export async function saveImage(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, message: admin.message };
  const sb = admin.sb;

  const id = str(formData, "id");
  const upload = str(formData, "download_upload_path").slice(0, 300);
  const previewUpload = str(formData, "preview_upload_path").slice(0, 300);

  const title = str(formData, "title").slice(0, 160);
  if (!title) {
    return { ok: false, message: "A title is needed, so the page has a name." };
  }

  const slug = slugify(str(formData, "slug") || title);
  if (slug.length < 2) {
    return {
      ok: false,
      message: "The page address needs at least two letters or numbers. Try another one.",
    };
  }

  // The table asks for at least three characters of alt text, and no more than
  // two hundred. Say so here, before the database has to refuse the write.
  const typedAlt = str(formData, "alt_text");
  const alt = (typedAlt || title).slice(0, 200);
  if (alt.length < 3) {
    return { ok: false, message: "The image alt text needs at least three characters." };
  }

  const typedStudy = str(formData, "study");
  const study = STUDIES.includes(typedStudy) ? typedStudy : "calendar";
  const collectionId = await setForStudy(sb, study, str(formData, "collection_id"));

  const row = {
    slug,
    title,
    description: str(formData, "description").slice(0, 600) || null,
    alt_text: alt,
    study,
    collection_id: collectionId,
    type: "free",
    is_published: bool(formData, "is_published"),
    position: num(formData, "position"),
  };

  // A file uploaded from the phone wins; a typed path is the fallback.
  const previewPath = previewUpload || str(formData, "preview_path").slice(0, 300);
  const downloadPath = upload || str(formData, "download_path").slice(0, 300);

  if (id) {
    const patch: Record<string, unknown> = { ...row };
    if (previewPath) patch.preview_path = previewPath;
    if (downloadPath) patch.download_path = downloadPath;
    const { error } = await sb.from("images").update(patch).eq("id", id);
    if (error) return { ok: false, message: why(error.message, error.code) };
  } else {
    const { error } = await sb
      .from("images")
      .insert({ ...row, preview_path: previewPath || null, download_path: downloadPath || null });
    if (error) return { ok: false, message: why(error.message, error.code) };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/subscribers");
  revalidatePath("/freebies");
  revalidatePath("/collections");
  revalidatePath("/c/[slug]", "page");
  revalidatePath("/");
  revalidatePath(`/p/${slug}`);

  return {
    ok: true,
    message: id
      ? "Saved. The page on the site is up to date."
      : `Saved. ${title} is in the list, and ${row.is_published ? "live on the site" : "hidden until it is published"}.`,
  };
}

export async function toggleImage(
  _prev: ActionResult,
  formData: FormData,
) {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, message: admin.message };
  const next = bool(formData, "next");
  const { error } = await admin.sb
    .from("images")
    .update({ is_published: next })
    .eq("id", str(formData, "id"));
  if (error) return { ok: false, message: why(error.message, error.code) };

  revalidatePath("/admin");
  revalidatePath("/freebies");
  revalidatePath("/");
  return { ok: true, message: next ? "Published. It is on the site now." : "Hidden. It is off the site." };
}

export async function deleteImage(
  _prev: ActionResult,
  formData: FormData,
) {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, message: admin.message };
  const { error } = await admin.sb.from("images").delete().eq("id", str(formData, "id"));
  if (error) return { ok: false, message: why(error.message, error.code) };

  revalidatePath("/admin");
  revalidatePath("/freebies");
  revalidatePath("/");
  return { ok: true, message: "Deleted. That row is gone from the table." };
}

/* ── picks ────────────────────────────────────────────────────────────── */

export async function savePick(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, message: admin.message };
  const sb = admin.sb;

  const id = str(formData, "id");
  const image = str(formData, "pick_upload_path").slice(0, 300);

  const title = str(formData, "title").slice(0, 160);
  const note = str(formData, "note").slice(0, 400);
  const url = str(formData, "url");

  if (!title) return { ok: false, message: "A title is needed for the pick." };
  if (!note) return { ok: false, message: "Write one line about why it is here." };
  if (!/^https:\/\//.test(url)) {
    return { ok: false, message: "The shop link has to start with https://" };
  }

  const slug = slugify(str(formData, "slug") || title);
  if (slug.length < 2) {
    return { ok: false, message: "The page address needs at least two letters or numbers." };
  }

  const category = str(formData, "category");
  const row = {
    slug,
    title,
    note,
    category: (CATEGORIES.includes(category) ? category : "other") as
      | "planner"
      | "frame"
      | "supply"
      | "other",
    store: str(formData, "store").slice(0, 80) || "Shop",
    url: url.slice(0, 500),
    is_amazon: bool(formData, "is_amazon"),
    is_published: bool(formData, "is_published"),
    sort_order: num(formData, "sort_order"),
  };

  if (id) {
    const patch: Partial<PickRow> = { ...row };
    if (image) patch.image_path = image;
    const { error } = await sb.from("picks").update(patch).eq("id", id);
    if (error) return { ok: false, message: why(error.message, error.code) };
  } else {
    const { error } = await sb.from("picks").insert({ ...row, image_path: image || null });
    if (error) return { ok: false, message: why(error.message, error.code) };
  }

  revalidatePath("/admin");
  revalidatePath("/picks");
  return { ok: true, message: id ? "Saved. The picks page is up to date." : "Saved. The pick is in the list." };
}

export async function togglePick(
  _prev: ActionResult,
  formData: FormData,
) {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, message: admin.message };
  const next = bool(formData, "next");
  const { error } = await admin.sb
    .from("picks")
    .update({ is_published: next })
    .eq("id", str(formData, "id"));
  if (error) return { ok: false, message: why(error.message, error.code) };

  revalidatePath("/admin");
  revalidatePath("/picks");
  return { ok: true, message: next ? "Published on the picks page." : "Hidden from the picks page." };
}

export async function deletePick(
  _prev: ActionResult,
  formData: FormData,
) {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, message: admin.message };
  const { error } = await admin.sb.from("picks").delete().eq("id", str(formData, "id"));
  if (error) return { ok: false, message: why(error.message, error.code) };

  revalidatePath("/admin");
  revalidatePath("/picks");
  return { ok: true, message: "Deleted." };
}

/* ── subscribers ──────────────────────────────────────────────────────── */

export async function deleteSubscriber(
  _prev: ActionResult,
  formData: FormData,
) {
  const admin = await requireAdmin();
  if (!admin.ok) return { ok: false, message: admin.message };
  const { error } = await admin.sb.from("subscribers").delete().eq("id", str(formData, "id"));
  if (error) return { ok: false, message: why(error.message, error.code) };

  revalidatePath("/admin/subscribers");
  return { ok: true, message: "Removed from the list." };
}

/* ── the password ─────────────────────────────────────────────────────── */

export type PasswordResult = { ok: boolean; message: string };

/**
 * Changing the password asks for the current one first. A session cookie on its
 * own is not enough to lock the owner out of her own studio.
 */
export async function changePassword(
  _prev: PasswordResult | null,
  formData: FormData,
): Promise<PasswordResult> {
  const sb = await supabaseAuth();
  if (!sb) return { ok: false, message: "Supabase is not connected." };
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user?.email) return { ok: false, message: "You are not signed in." };

  const current = str(formData, "current");
  const next = str(formData, "next");
  const again = str(formData, "again");

  if (!current) return { ok: false, message: "Type the password you use now." };
  if (next.length < 8) return { ok: false, message: "The new password needs at least 8 characters." };
  if (next !== again) return { ok: false, message: "The two new passwords are not the same." };
  if (next === current) return { ok: false, message: "The new password is the one you already use." };

  const check = await sb.auth.signInWithPassword({ email: user.email, password: current });
  if (check.error) return { ok: false, message: "That is not the current password." };

  const { error } = await sb.auth.updateUser({ password: next });
  if (error) return { ok: false, message: `Not changed: ${error.message}` };

  revalidatePath("/admin");
  return { ok: true, message: "Password changed. Use the new one from now on." };
}
