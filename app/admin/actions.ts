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
  if (!row.slug || !row.title) throw new Error("عنوان و نشانی لازم است.");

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

/* ── پیشنهادها (جدول picks) ──────────────────────────────────────────── */

export async function savePick(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const image = str(formData, "pick_upload_path").slice(0, 300);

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

/* ── مشترکین (جدول subscribers) ───────────────────────────────────────── */

export async function deleteSubscriber(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("subscribers").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/subscribers");
}

/* ── گذرواژه ─────────────────────────────────────────────────────────── */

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
  if (!sb) return { ok: false, message: "Supabase وصل نیست." };
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user?.email) return { ok: false, message: "وارد نشده‌اید." };

  const current = str(formData, "current");
  const next = str(formData, "next");
  const again = str(formData, "again");

  if (!current) return { ok: false, message: "گذرواژه‌ی فعلی را بنویسید." };
  if (next.length < 8) return { ok: false, message: "گذرواژه‌ی نو باید دست کم ۸ نویسه باشد." };
  if (next !== again) return { ok: false, message: "دو گذرواژه‌ی نو یکسان نیستند." };
  if (next === current) return { ok: false, message: "گذرواژه‌ی نو با گذرواژه‌ی فعلی یکی است." };

  const check = await sb.auth.signInWithPassword({ email: user.email, password: current });
  if (check.error) return { ok: false, message: "گذرواژه‌ی فعلی درست نیست." };

  const { error } = await sb.auth.updateUser({ password: next });
  if (error) return { ok: false, message: `عوض نشد: ${error.message}` };

  revalidatePath("/admin");
  return { ok: true, message: "گذرواژه عوض شد. از این به بعد با گذرواژه‌ی نو وارد شوید." };
}
