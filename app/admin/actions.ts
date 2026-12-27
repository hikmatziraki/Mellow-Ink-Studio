"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase-auth";
import type { Freebie, Product, Pick as PickRow } from "@/lib/database.types";

async function requireAdmin() {
  const sb = await supabaseAuth();
  if (!sb) throw new Error("Supabase is not configured yet.");
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) throw new Error("Not signed in.");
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

/* ── Auth ─────────────────────────────────────────────────────────────── */

export async function signIn(_prev: string | null, formData: FormData): Promise<string | null> {
  const sb = await supabaseAuth();
  if (!sb) return "Supabase is not connected yet. Finish Step 2 first.";
  const email = str(formData, "email");
  const password = str(formData, "password");
  if (!email || !password) return "Email and password are required.";

  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return "Wrong email or password.";
  revalidatePath("/admin");
  redirect("/admin");
}

export async function signOut() {
  const sb = await supabaseAuth();
  await sb?.auth.signOut();
  revalidatePath("/admin");
  redirect("/admin");
}

/* ── Upload ───────────────────────────────────────────────────────────── */

async function uploadIfPresent(
  sb: Awaited<ReturnType<typeof supabaseAuth>>,
  fd: FormData,
  field: string,
  folder: string,
): Promise<string | null> {
  const file = fd.get(field);
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > 15 * 1024 * 1024) throw new Error("File is larger than 15 MB.");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80);
  const path = `${folder}/${Date.now()}-${safeName}`;
  const { error } = await sb!.storage
    .from("freebies")
    .upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

/* ── Freebies ─────────────────────────────────────────────────────────── */

export async function saveFreebie(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const upload = await uploadIfPresent(sb, formData, "file", "freebies");
  const preview = await uploadIfPresent(sb, formData, "preview", "previews");

  const row = {
    slug: str(formData, "slug").toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    title: str(formData, "title").slice(0, 160),
    description: str(formData, "description").slice(0, 600) || null,
    kind: (str(formData, "kind") || "other") as "calendar" | "wallpaper" | "tracker" | "other",
    month_label: str(formData, "month_label").slice(0, 40) || null,
    is_published: bool(formData, "is_published"),
    sort_order: num(formData, "sort_order"),
  };

  if (!row.slug || !row.title) throw new Error("Slug and title are required.");

  if (id) {
    const patch: Partial<Freebie> = { ...row };
    if (upload) patch.file_path = upload;
    if (preview) patch.preview_path = preview;
    const { error } = await sb.from("freebies").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await sb
      .from("freebies")
      .insert({ ...row, file_path: upload, preview_path: preview });
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/freebies");
  revalidatePath("/");
}

export async function toggleFreebie(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const next = bool(formData, "next");
  const { error } = await sb.from("freebies").update({ is_published: next }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/freebies");
  revalidatePath("/");
}

export async function deleteFreebie(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("freebies").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/freebies");
}

/* ── Products ─────────────────────────────────────────────────────────── */

export async function saveProduct(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const image = await uploadIfPresent(sb, formData, "image", "products");

  const url = str(formData, "checkout_url");
  if (!/^https:\/\//.test(url)) throw new Error("Checkout link must start with https://");

  const row = {
    slug: str(formData, "slug").toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    title: str(formData, "title").slice(0, 160),
    description: str(formData, "description").slice(0, 800) || null,
    price_label: str(formData, "price_label").slice(0, 24) || null,
    checkout_url: url.slice(0, 500),
    is_published: bool(formData, "is_published"),
    sort_order: num(formData, "sort_order"),
  };
  if (!row.slug || !row.title) throw new Error("Slug and title are required.");

  if (id) {
    const patch: Partial<Product> = { ...row };
    if (image) patch.image_path = image;
    const { error } = await sb.from("products").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await sb.from("products").insert({ ...row, image_path: image });
    if (error) throw new Error(error.message);
  }
  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/");
}

export async function toggleProduct(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb
    .from("products")
    .update({ is_published: bool(formData, "next") })
    .eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/shop");
}

export async function deleteProduct(formData: FormData) {
  const sb = await requireAdmin();
  const { error } = await sb.from("products").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/shop");
}

/* ── Picks ────────────────────────────────────────────────────────────── */

export async function savePick(formData: FormData) {
  const sb = await requireAdmin();
  const id = str(formData, "id");
  const image = await uploadIfPresent(sb, formData, "image", "picks");

  const url = str(formData, "url");
  if (!/^https:\/\//.test(url)) throw new Error("Link must start with https:// (no shorteners).");

  const row = {
    slug: str(formData, "slug").toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    title: str(formData, "title").slice(0, 160),
    note: str(formData, "note").slice(0, 400),
    category: (str(formData, "category") || "other") as "planner" | "frame" | "supply" | "other",
    store: str(formData, "store").slice(0, 60) || null,
    url: url.slice(0, 500),
    is_amazon: bool(formData, "is_amazon"),
    is_published: bool(formData, "is_published"),
    sort_order: num(formData, "sort_order"),
  };
  if (!row.slug || !row.title || !row.note) throw new Error("Slug, title and note are required.");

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
  revalidatePath("/");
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
