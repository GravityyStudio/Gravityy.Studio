"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import Button from "@/components/ui/Button";
import { confirmPlanPayment, startCheckout } from "./actions";
import { loadRazorpay } from "@/lib/loadRazorpay";

export default function PayButton({ planId, label }: { planId: string; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  const pay = () =>
    start(async () => {
      setError("");
      const r = await startCheckout(planId);
      if (r.kind === "error") return setError(r.message);
      if (r.kind === "redirect") return void (window.location.href = r.url); // Stripe-hosted checkout
      try {
        const Razorpay = await loadRazorpay();
        const rzp = new Razorpay({
          key: r.keyId,
          order_id: r.orderId,
          amount: r.amount,
          currency: r.currency,
          name: "Gravityy Studio",
          description: r.name,
          prefill: { email: r.email },
          notes: { user_id: r.userId, plan_id: r.planId }, // copied onto the payment → webhook links it to the plan
          theme: { color: "#4D7C0F" },
          // Recorded right away from the signed response (the webhook and the admin sync are back-ups).
          handler: (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
            start(async () => {
              const c = await confirmPlanPayment(resp);
              if (!c.ok) return setError(c.message);
              router.push(c.pending ? "/portal/billing?paid=pending" : "/portal/billing?paid=1");
            }),
        });
        rzp.on("payment.failed", (resp) => setError(resp.error?.description ?? "Payment failed. Please try again."));
        rzp.open();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't start the payment.");
      }
    });

  return (
    <div className="flex flex-col gap-3">
      <Button variant="accent" onClick={pay} disabled={pending} className="w-full">
        <Lock size={15} aria-hidden="true" />
        {pending ? "Starting secure checkout…" : label}
      </Button>
      <p role="status" className="min-h-5 text-sm text-danger">
        {error}
      </p>
    </div>
  );
}
