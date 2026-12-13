"use server";
import { requireUser } from "@/lib/auth";
import { isPlaceholderPrice, providerFor, type Plan } from "@/lib/billing";
import { createRazorpayOrder, createStripeSession, recordRazorpayPayment } from "@/lib/payments";
import { verifyRazorpaySignature } from "@/lib/webhook-verify";

export type CheckoutResult =
  | { kind: "redirect"; url: string }
  | { kind: "razorpay"; keyId: string; orderId: string; amount: number; currency: string; name: string; email: string; planId: string; userId: string }
  | { kind: "error"; message: string };

/**
 * Checkout action (server-side pricing). The client sends only a plan id; price, tax and provider are decided here
 * from the plans table. IN → Razorpay (INR + GST), GLOBAL → Stripe (USD).
 */
export async function startCheckout(planId: string): Promise<CheckoutResult> {
  const { supabase, user, profile } = await requireUser(`/pricing/checkout?plan=${encodeURIComponent(planId)}`);
  const { data: plan } = await supabase.from("plans").select("*").eq("id", planId).eq("active", true).maybeSingle<Plan>();
  if (!plan || isPlaceholderPrice(plan)) return { kind: "error", message: "That plan isn't available any more." };
  const email = profile.email || user.email || "";
  try {
    if (providerFor(plan.region) === "stripe") return { kind: "redirect", url: await createStripeSession(plan, { id: user.id, email }) };
    const order = await createRazorpayOrder(plan, { id: user.id });
    return { kind: "razorpay", ...order, name: plan.name, email, planId: plan.id, userId: user.id };
  } catch (e) {
    return { kind: "error", message: e instanceof Error ? e.message : "Checkout failed. Please try again." };
  }
}

/**
 * Razorpay checkout callback. A valid signature (order|payment, signed with our key secret) proves the payment belongs
 * to our order; the payment itself is then read from Razorpay and recorded, so nothing waits on the webhook.
 */
export async function confirmPlanPayment(r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
  await requireUser("/portal/billing");
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !verifyRazorpaySignature(`${r.razorpay_order_id}|${r.razorpay_payment_id}`, r.razorpay_signature, secret)) {
    return { ok: false as const, message: "We couldn't confirm this payment. If money left your account, contact us with the payment id." };
  }
  for (let i = 0; i < 3; i++) {
    const result = await recordRazorpayPayment(r.razorpay_payment_id).catch(() => "error");
    if (result === "recorded" || result === "duplicate") return { ok: true as const };
    if (!result.startsWith("not captured")) break;
    await new Promise((res) => setTimeout(res, 2000)); // captured a moment after the callback
  }
  return { ok: true as const, pending: true };
}
