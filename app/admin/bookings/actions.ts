"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { confirmBooking, declineBooking } from "@/lib/cal";

const uidSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[A-Za-z0-9_-]+$/);

async function act(form: FormData, approve: boolean) {
  const { supabase, user } = await requireAdmin();
  const uid = uidSchema.safeParse(form.get("uid"));
  if (!uid.success) redirect("/admin/bookings?error=Unknown+booking");
  const reason =
    String(form.get("reason") ?? "")
      .trim()
      .slice(0, 300) || undefined;
  let error = "";
  try {
    if (approve) await confirmBooking(uid.data);
    else await declineBooking(uid.data, reason);
    await audit(supabase, user, approve ? "approve" : "reject", "cal_bookings", uid.data, reason ? { reason } : {});
  } catch (e) {
    error = e instanceof Error ? e.message : "Cal.com did not respond";
    console.error("[bookings]", error);
  }
  revalidatePath("/admin/bookings");
  redirect(`/admin/bookings?${error ? `error=${encodeURIComponent(error)}` : `done=${approve ? "approved" : "rejected"}`}`);
}

export async function approveBooking(form: FormData) {
  await act(form, true);
}

export async function rejectBooking(form: FormData) {
  await act(form, false);
}
