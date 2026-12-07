"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import type { Result } from "@/app/admin/actions";

const TYPES = /^(image\/(jpeg|png|webp|avif|gif|svg\+xml)|video\/(mp4|webm))$/;
const MAX = 10 * 1024 * 1024; // matches the bucket's file_size_limit

type Admin = Awaited<ReturnType<typeof requireAdmin>>;

/** Checks and stores one file in the public `media` bucket; returns its path. Names are slugged + timestamped (no overwrites). */
async function put({ supabase, user }: Admin, f: File): Promise<{ path?: string; error?: string }> {
  if (!TYPES.test(f.type)) return { error: `${f.name}: use JPG, PNG, WebP, AVIF, GIF, SVG, MP4 or WebM.` };
  if (f.size > MAX) return { error: `${f.name}: files must be 10 MB or smaller.` };
  const dot = f.name.lastIndexOf(".");
  const base =
    (dot > 0 ? f.name.slice(0, dot) : f.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "file";
  const path = `${Date.now().toString(36)}-${base}${dot > 0 ? f.name.slice(dot).toLowerCase() : ""}`;
  const { error } = await supabase.storage.from("media").upload(path, f, { contentType: f.type, cacheControl: "31536000", upsert: false });
  if (error) return { error: `${f.name}: ${error.message}` };
  await audit(supabase, user, "upload", "media", path, { size: f.size, type: f.type });
  return { path };
}

/** Media library upload (Storage RLS: admins only). */
export async function uploadMedia(_: Result, form: FormData): Promise<Result> {
  const admin = await requireAdmin();
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { error: "Choose at least one file." };
  for (const f of files) {
    const r = await put(admin, f);
    if (r.error) return { error: r.error };
  }
  revalidatePath("/admin/cms/media");
  return { ok: true };
}

/** One file from a CMS form field (team photo, testimonial photo…): uploads it and returns its public URL. */
export async function uploadForField(form: FormData): Promise<{ url?: string; error?: string }> {
  const admin = await requireAdmin();
  const f = form.get("file");
  if (!(f instanceof File) || !f.size) return { error: "Choose a file." };
  const r = await put(admin, f);
  if (!r.path) return { error: r.error };
  revalidatePath("/admin/cms/media");
  return { url: admin.supabase.storage.from("media").getPublicUrl(r.path).data.publicUrl };
}

export async function deleteMedia(_: Result, form: FormData): Promise<Result> {
  const { supabase, user } = await requireAdmin();
  const name = String(form.get("name") ?? "");
  if (!/^[\w.-]+$/.test(name)) return { error: "Invalid file." };
  const { error } = await supabase.storage.from("media").remove([name]);
  if (error) return { error: error.message };
  await audit(supabase, user, "delete", "media", name);
  revalidatePath("/admin/cms/media");
  return { ok: true };
}
