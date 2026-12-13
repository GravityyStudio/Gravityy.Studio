import { audit } from "./audit";
import { sendInvoiceEmail } from "./email";
import { SITE } from "./seo";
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
  const { data: row } = await db.from("document_payments").select("id, document_id, stage, amount_minor, status").eq("order_id", orderId).maybeSingle();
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
  await docInvoice(db, doc, row.stage as "advance" | "balance", row.amount_minor, paymentId);
  return "recorded" as const;
}

/**
 * A paid advance or balance gets its own invoice: listed in the admin Invoices page, in the client's portal when their
 * account email matches the document's, and emailed to the client (owner-approved). The amount includes GST, so the
 * GST part is worked back out of it at the document's rate.
 */
async function docInvoice(db: ReturnType<typeof createSupabaseService>, doc: PayDoc, stage: "advance" | "balance", amount: number, paymentId: string) {
  const rate = Number(doc.tax_rate) || 0;
  const tax = Math.round((amount * rate) / (1 + rate));
  const what = `${stage === "advance" ? "Advance" : "Balance"} · ${doc.kind === "quote" ? "Quotation" : "Invoice"} ${doc.number}`;
  const label = doc.project ? `${what} · ${doc.project}` : what;
  const email = doc.client?.email?.trim().toLowerCase() || null;
  const userId = email ? (await db.from("profiles").select("id").ilike("email", email).maybeSingle<{ id: string }>()).data?.id : undefined;
  const lines: [string, string][] = [[label, `₹${((amount - tax) / 100).toLocaleString("en-IN")}`]];
  if (tax) lines.push([`GST ${Math.round(rate * 100)}%`, `₹${(tax / 100).toLocaleString("en-IN")}`]);
  const { data: inv, error } = await db
    .from("invoices")
    .insert({
      user_id: userId ?? null,
      email,
      plan_id: null,
      provider: "razorpay",
      provider_ref: paymentId,
      currency: "INR",
      subtotal_minor: amount - tax,
      tax_minor: tax,
      total_minor: amount,
      snapshot: {
        kind: "document",
        label,
        lines,
        stage,
        document: { id: doc.id, number: doc.number, kind: doc.kind, project: doc.project, client: doc.client },
      },
    })
    .select("id, number")
    .single<{ id: string; number: number }>();
  if (error) {
    if (error.code !== "23505") console.error("[doc-payments] invoice not created", error.message);
    return;
  }
  await audit(db, null, "create", "invoices", inv.id, { document: doc.number, stage, amount });
  if (email)
    await sendInvoiceEmail({
      to: email,
      number: inv.number,
      planName: label,
      lines: [...lines, ["Paid via", "Razorpay"]],
      total: `₹${(amount / 100).toLocaleString("en-IN")}`,
      url: userId ? `${SITE}/portal/invoices/${inv.id}` : `${SITE}/d/${doc.token}`,
    }).catch((e) => console.error("[doc-payments] invoice email failed", e));
}
