import { audit } from "./audit";
import { dueNow, totals, type Doc } from "./docs";
import { createSupabaseService } from "./supabase/service";

// Client payments against a quotation or invoice (Razorpay, INR). The amount is always decided here from the
// document, never by the browser: the advance (50% unless the studio set an amount), then the balance once opened.

type PayDoc = Doc & { id: string; advance_amount: number | null; balance_open: boolean };
const PAYABLE = ["sent", "accepted", "paid"];

/** Rupees paid so far on a document. */
export async function paidSoFar(db: ReturnType<typeof createSupabaseService>, documentId: string) {
  const { data } = await db.from("document_payments").select("amount_minor").eq("document_id", documentId).eq("status", "paid");
  return Math.round((data ?? []).reduce((a, r) => a + r.amount_minor, 0) / 100);
}

/** The document behind a client link, with what is paid and what can be paid now. */
export async function payState(token: string) {
  const db = createSupabaseService();
  const { data } = await db.from("documents").select("*").eq("token", token).maybeSingle();
  if (!data) return null;
  const doc = { ...(data as unknown as PayDoc), tax_rate: Number(data.tax_rate) };
  const total = totals(doc).total;
  const paid = await paidSoFar(db, doc.id);
  const due = PAYABLE.includes(doc.status) ? dueNow({ total, advanceAmount: doc.advance_amount, paid, balanceOpen: doc.balance_open }) : null;
  return { db, doc, total, paid, due };
}

const auth = () => {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new Error("Online payment isn't set up yet. Please contact us to pay.");
  return { id, header: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}` };
};

/** Creates a Razorpay order for what is due now on this document and remembers it, so the payment can be matched. */
export async function createDocOrder(token: string) {
  const s = await payState(token);
  if (!s?.due) throw new Error("There is nothing to pay on this document right now.");
  const { id, header } = auth();
  const amount = s.due.amount * 100;
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: header, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount,
      currency: "INR",
      receipt: `${s.doc.number}-${s.due.stage}`.slice(0, 40),
      notes: { document_id: s.doc.id, stage: s.due.stage },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const json = (await res.json()) as { id?: string; error?: { description: string } };
  if (!res.ok || !json.id) throw new Error(json.error?.description ?? `Razorpay responded ${res.status}`);
  const { error } = await s.db.from("document_payments").insert({ document_id: s.doc.id, stage: s.due.stage, order_id: json.id, amount_minor: amount });
  if (error) throw new Error("Couldn't start the payment. Please try again.");
  return { keyId: id, orderId: json.id, amount, stage: s.due.stage, number: s.doc.number, project: s.doc.project, client: s.doc.client };
}

/**
 * Marks the order paid (once: a replay or the webhook after the checkout callback changes nothing), then sets the
 * document to paid when the total is covered, or accepted once the advance is in. `amountPaid` (paise) is checked
 * when the caller has it (webhook); the checkout callback is covered by Razorpay's signature on the order.
 */
export async function markDocPaid(orderId: string, paymentId: string, amountPaid?: number) {
  const db = createSupabaseService();
  const { data: row } = await db.from("document_payments").select("id, document_id, amount_minor, status").eq("order_id", orderId).maybeSingle();
  if (!row) return "unknown" as const;
  if (row.status === "paid") return "duplicate" as const;
  if (amountPaid !== undefined && amountPaid < row.amount_minor) {
    console.error(`[doc-payments] ${paymentId}: paid ${amountPaid}, order ${orderId} expects ${row.amount_minor}`);
    return "short" as const;
  }
  const { data: done } = await db
    .from("document_payments")
    .update({ status: "paid", payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq("id", row.id)
    .eq("status", "created")
    .select("id");
  if (!done?.length) return "duplicate" as const;

  const { data: d } = await db.from("documents").select("*").eq("id", row.document_id).single();
  const doc = { ...(d as unknown as PayDoc), tax_rate: Number(d!.tax_rate) };
  const paid = await paidSoFar(db, doc.id);
  const status = paid >= totals(doc).total ? "paid" : doc.status === "draft" || doc.status === "sent" ? "accepted" : doc.status;
  if (status !== doc.status) await db.from("documents").update({ status }).eq("id", doc.id);
  await audit(db, null, "payment", "documents", doc.id, { provider: "razorpay", payment: paymentId, amount: row.amount_minor, paid_rupees: paid });
  return "recorded" as const;
}
