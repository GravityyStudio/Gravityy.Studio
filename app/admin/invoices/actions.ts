"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { syncRazorpayPayments } from "@/lib/payments";

/** Records any captured Razorpay payment from the last 30 days that the site missed (safe to press any time). */
export async function syncRazorpay() {
  await requireAdmin();
  let q: string;
  try {
    const c = await syncRazorpayPayments(30);
    q = `synced=${c.recorded}&checked=${c.checked}`;
  } catch (e) {
    q = `error=${encodeURIComponent(e instanceof Error ? e.message : "Razorpay check failed")}`;
  }
  redirect(`/admin/invoices?${q}`);
}
