"use server";
import { createDocOrder, markDocPaid } from "@/lib/doc-payments";
import { verifyRazorpaySignature } from "@/lib/webhook-verify";

const TOKEN = /^[a-f0-9]{64}$/;

export type StartResult =
  | { ok: true; keyId: string; orderId: string; amount: number; description: string; prefill: { name?: string; email?: string; contact?: string } }
  | { ok: false; message: string };

/** Opens a Razorpay order for what is due now on this document (advance, or the balance once opened). */
export async function startDocPayment(token: string): Promise<StartResult> {
  if (!TOKEN.test(token)) return { ok: false, message: "This link isn't valid." };
  try {
    const o = await createDocOrder(token);
    const what = o.stage === "advance" ? "Advance" : "Balance";
    return {
      ok: true,
      keyId: o.keyId,
      orderId: o.orderId,
      amount: o.amount,
      description: `${what} · ${o.number}${o.project ? ` · ${o.project}` : ""}`.slice(0, 250),
      prefill: { name: o.client.name, email: o.client.email, contact: o.client.phone },
    };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Couldn't start the payment." };
  }
}

/** Checkout callback: Razorpay signs order|payment with our key secret; only a valid signature marks the order paid. */
export async function confirmDocPayment(r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !verifyRazorpaySignature(`${r.razorpay_order_id}|${r.razorpay_payment_id}`, r.razorpay_signature, secret)) {
    return { ok: false as const, message: "We couldn't confirm this payment. If money left your account, contact us with the payment id." };
  }
  const result = await markDocPaid(r.razorpay_order_id, r.razorpay_payment_id);
  return result === "recorded" || result === "duplicate"
    ? { ok: true as const }
    : { ok: false as const, message: "Payment received but not matched. We'll check it and confirm." };
}
