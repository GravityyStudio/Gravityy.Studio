import { NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/webhook-verify";
import { recordRazorpayPayment } from "@/lib/payments";

// Razorpay → signature-verified webhook → invoice + snapshot (Postgres) → invoice email (Resend).
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Razorpay webhooks not configured" }, { status: 503 });

  const raw = await req.text(); // raw body: required for the signature
  if (!verifyRazorpaySignature(raw, req.headers.get("x-razorpay-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw) as { event: string; payload: { payment?: { entity: { id: string } } } };
  const payment = event.payload.payment?.entity;

  if (event.event === "payment.captured" && payment) {
    // Same recorder as the checkout callback and the admin sync: whichever sees the payment first records it.
    const result = await recordRazorpayPayment(payment.id);
    return NextResponse.json({ received: true, result });
  }
  return NextResponse.json({ received: true, result: "ignored" });
}
