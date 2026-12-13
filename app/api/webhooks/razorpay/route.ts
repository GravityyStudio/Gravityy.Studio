import { NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/webhook-verify";
import { recordPayment } from "@/lib/payments";
import { markDocPaid } from "@/lib/doc-payments";

// Razorpay → signature-verified webhook → invoice + snapshot (Postgres) → invoice email (Resend).
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Razorpay webhooks not configured" }, { status: 503 });

  const raw = await req.text(); // raw body: required for the signature
  if (!verifyRazorpaySignature(raw, req.headers.get("x-razorpay-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw) as {
    event: string;
    payload: { payment?: { entity: { id: string; order_id?: string; amount: number; currency: string; email?: string; notes?: Record<string, string> } } };
  };
  const payment = event.payload.payment?.entity;

  if (event.event === "payment.captured" && payment) {
    // A quote / invoice payment (advance or balance): matched by the order we created for it. Idempotent with the
    // checkout callback, so whichever arrives second changes nothing.
    if (payment.order_id) {
      const doc = await markDocPaid(payment.order_id, payment.id, payment.amount);
      if (doc !== "unknown") return NextResponse.json({ received: true, result: doc });
    }
    const result = await recordPayment({
      provider: "razorpay",
      // Razorpay sends a unique id per delivery in this header; fall back to the payment id.
      eventId: req.headers.get("x-razorpay-event-id") ?? payment.id,
      providerRef: payment.id,
      userId: payment.notes?.user_id,
      planId: payment.notes?.plan_id,
      email: payment.email,
      amountPaid: payment.amount,
      currency: payment.currency,
    });
    return NextResponse.json({ received: true, result });
  }
  return NextResponse.json({ received: true, result: "ignored" });
}
