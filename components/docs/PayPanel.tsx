"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock } from "lucide-react";
import { loadRazorpay } from "@/lib/loadRazorpay";
import { money } from "@/lib/docs";
import { confirmDocPayment, startDocPayment } from "@/app/d/[token]/actions";

type Props = { token: string; total: number; advance: number; paid: number; due: { stage: "advance" | "balance"; amount: number } | null };

/**
 * Payment schedule on a client's quote / invoice link: advance now, balance at completion. The button pays exactly
 * what is due (the server decides the amount); Razorpay's signed response marks it paid and the page refreshes.
 */
export default function PayPanel({ token, total, advance, paid, due }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const balance = total - advance;
  const advanceDone = paid >= advance;
  const allDone = paid >= total;

  const pay = () =>
    start(async () => {
      setMsg(null);
      const r = await startDocPayment(token);
      if (!r.ok) return setMsg({ ok: false, text: r.message });
      try {
        const Razorpay = await loadRazorpay();
        const rzp = new Razorpay({
          key: r.keyId,
          order_id: r.orderId,
          amount: r.amount,
          currency: "INR",
          name: "Gravityy Studio",
          description: r.description,
          prefill: r.prefill,
          theme: { color: "#4D7C0F" },
          handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
            const c = await confirmDocPayment(resp);
            setMsg(c.ok ? { ok: true, text: "Payment received. Thank you!" } : { ok: false, text: c.message });
            router.refresh();
          },
        });
        rzp.on("payment.failed", (e) => setMsg({ ok: false, text: e.error?.description ?? "Payment failed. Please try again." }));
        rzp.open();
      } catch (e) {
        setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn't start the payment." });
      }
    });

  const row = (label: string, amount: number, state: string, done: boolean) => (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="flex items-center gap-2.5">
        <CheckCircle2 size={18} aria-hidden="true" className={done ? "text-[rgb(var(--brand-green-ink))]" : "text-fg/20"} />
        <span>
          <span className="block font-medium">{label}</span>
          <span className="block text-[13px] text-muted">{state}</span>
        </span>
      </span>
      <span className="font-semibold tabular-nums">{money(amount)}</span>
    </li>
  );

  return (
    <section aria-labelledby="pay-h" className="mx-auto mb-6 max-w-[794px] px-4 print:hidden">
      <div className="rounded-[20px] border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="pay-h" className="text-[18px] font-semibold tracking-[-0.02em]">
            Payment
          </h2>
          <p className="text-sm text-muted">
            Paid {money(paid)} of {money(total)}
          </p>
        </div>
        <ul className="mt-2 divide-y divide-line">
          {row("Advance", advance, advanceDone ? "Paid" : "Due now, to start the project", advanceDone)}
          {balance > 0 &&
            row("Balance", balance, allDone ? "Paid" : due?.stage === "balance" ? "Due now, the project is complete" : "Due at project completion", allDone)}
        </ul>
        {due && (
          <button type="button" onClick={pay} disabled={pending} className="btn btn-primary mt-4 w-full sm:w-auto">
            <Lock size={15} aria-hidden="true" />
            {pending ? "Opening secure checkout…" : `Pay ${due.stage === "advance" ? (paid ? "rest of advance" : "advance") : "balance"} ${money(due.amount)}`}
          </button>
        )}
        <p className="mt-3 text-[13px] text-muted">Secure payment by Razorpay: UPI, cards, net banking and wallets. Razorpay emails you a receipt.</p>
        <p role="status" className={`min-h-5 text-sm ${msg?.ok ? "text-success" : "text-[rgb(var(--danger))]"}`}>
          {msg?.text}
        </p>
      </div>
    </section>
  );
}
