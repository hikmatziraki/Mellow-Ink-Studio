"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase-auth";
import type { Pick as PickRow } from "@/lib/database.types";

async function requireAdmin() {
  const sb = await supabaseAuth();
  if (!sb) throw new Error("Supabase is not connected.");
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) throw new Error("You are not signed in.");
  return sb;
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
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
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

export async function signOut() {
  const sb = await supabaseAuth();
  await sb?.auth.signOut();
  revalidatePath("/admin");
  redirect("/admin");
}

/* ── pages (the images table) ─────────────────────────────────────────── */

export async function saveImage(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const upload = str(formData, "download_upload_path").slice(0, 300);
  const previewUpload = str(formData, "preview_upload_path").slice(0, 300);

  const row = {
    slug: slugify(str(formData, "slug") || str(formData, "title")),
    title: str(formData, "title").slice(0, 160),
    description: str(formData, "description").slice(0, 600) || null,
    alt_text: str(formData, "alt_text").slice(0, 300) || str(formData, "title").slice(0, 300),
    study: str(formData, "study") || "calendar",
    type: "free",
    is_published: bool(formData, "is_published"),
    position: num(formData, "position"),
  };
  if (!row.slug || !row.title) throw new Error("A title and a page address are required.");

  // A file uploaded from the phone wins; a typed path is the fallback.
  const previewPath = previewUpload || str(formData, "preview_path").slice(0, 300);
  const downloadPath = upload || str(formData, "download_path").slice(0, 300);

  if (id) {
    const patch: Record<string, unknown> = { ...row };
    if (previewPath) patch.preview_path = previewPath;
    if (downloadPath) patch.download_path = downloadPath;
    const { error } = await sb.from("images").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await sb
      .from("images")
      .insert({ ...row, preview_path: previewPath, download_path: downloadPath });
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/freebies");
  revalidatePath("/");
}

export async function toggleImage(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb
    .from("images")
    .update({ is_published: bool(formData, "next") })
    .eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/freebies");
  revalidatePath("/");
}

export async function deleteImage(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("images").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/freebies");
}

/* ── picks ────────────────────────────────────────────────────────────── */

export async function savePick(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const image = str(formData, "pick_upload_path").slice(0, 300);

  const url = str(formData, "url");
  if (!/^https:\/\//.test(url)) throw new Error("The link must start with https://");

  const row = {
    slug: slugify(str(formData, "slug") || str(formData, "title")),
    title: str(formData, "title").slice(0, 160),
    note: str(formData, "note").slice(0, 400),
    category: (str(formData, "category") || "other") as "planner" | "frame" | "supply" | "other",
    store: str(formData, "store").slice(0, 80) || "Shop",
    url: url.slice(0, 500),
    is_amazon: bool(formData, "is_amazon"),
    is_published: bool(formData, "is_published"),
    sort_order: num(formData, "sort_order"),
  };
  if (!row.slug || !row.title || !row.note) {
    throw new Error("A title, a note and a link are required.");
  }

  if (id) {
    const patch: Partial<PickRow> = { ...row };
    if (image) patch.image_path = image;
    const { error } = await sb.from("picks").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await sb.from("picks").insert({ ...row, image_path: image });
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/picks");
}

export async function togglePick(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb
    .from("picks")
    .update({ is_published: bool(formData, "next") })
    .eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/picks");
}

export async function deletePick(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("picks").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/picks");
}

/* ── subscribers ──────────────────────────────────────────────────────── */

export async function deleteSubscriber(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("subscribers").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/subscribers");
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
