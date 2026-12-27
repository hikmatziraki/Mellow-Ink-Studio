"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase-auth";
import type { Pick as PickRow } from "@/lib/database.types";

async function requireAdmin() {
  const sb = await supabaseAuth();
  if (!sb) throw new Error("Supabase وصل نیست.");
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) throw new Error("وارد نشدهاید.");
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

/** Everything the site publishes lives in one folder of one bucket. */
async function uploadIfPresent(
  sb: Awaited<ReturnType<typeof supabaseAuth>>,
  fd: FormData,
  field: string,
  folder: string,
): Promise<string | null> {
  const file = fd.get(field);
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > 15 * 1024 * 1024) throw new Error("حجم فایل بیشتر از ۱۵ مگابایت است.");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80);
  const path = `${folder}/${Date.now()}-${safeName}`;
  const { error } = await sb!.storage
    .from("public")
    .upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) throw new Error(`بارگذاری نشد: ${error.message}`);
  return path;
}

/* ── ورود و خروج ──────────────────────────────────────────────────────── */

export async function signIn(_prev: string | null, formData: FormData): Promise<string | null> {
  const sb = await supabaseAuth();
  if (!sb) return "Supabase وصل نیست. متغیرهای محیطی را درست کنید.";
  const email = str(formData, "email");
  const password = str(formData, "password");
  if (!email || !password) return "ایمیل و گذرواژه لازم است.";

  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return "ایمیل یا گذرواژه درست نیست.";
  revalidatePath("/admin");
  redirect("/admin");
}

export async function signOut() {
  const sb = await supabaseAuth();
  await sb?.auth.signOut();
  revalidatePath("/admin");
  redirect("/admin");
}

/* ── صفحهها (جدول images) ────────────────────────────────────────────── */

export async function saveImage(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const upload = await uploadIfPresent(sb, formData, "file", "files");
  const previewUpload = await uploadIfPresent(sb, formData, "preview", "previews");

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
  if (!row.slug || !row.title) throw new Error("عنوان و نشانی لازم است.");

  const previewPath = str(formData, "preview_path").slice(0, 300) || previewUpload;
  const downloadPath = str(formData, "download_path").slice(0, 300) || upload;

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

/* ── پیشنهادها (جدول picks) ──────────────────────────────────────────── */

export async function savePick(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const image = await uploadIfPresent(sb, formData, "image", "picks");

  const url = str(formData, "url");
  if (!/^https:\/\//.test(url)) throw new Error("نشانی باید با https:// شروع شود.");

  const row = {
    slug: slugify(str(formData, "slug") || str(formData, "title")),
    title: str(formData, "title").slice(0, 160),
    note: str(formData, "note").slice(0, 400),
    category: (str(formData, "category") || "other") as "planner" | "frame" | "supply" | "other",
    store: str(formData, "store").slice(0, 80) || "فروشگاه",
    url: url.slice(0, 500),
    is_amazon: bool(formData, "is_amazon"),
    is_published: bool(formData, "is_published"),
    sort_order: num(formData, "sort_order"),
  };
  if (!row.slug || !row.title || !row.note) throw new Error("عنوان، توضیح و نشانی لازم است.");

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
