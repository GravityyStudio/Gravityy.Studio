"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { sendDocumentEmail } from "@/lib/email";
import { SITE } from "@/lib/seo";
import { STATUSES, addDays, money, todayIST, totals, type Doc } from "@/lib/docs";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const text = (max: number) => z.string().trim().max(max).optional().default("");
const item = z.object({
  service: z.string().trim().min(1).max(120),
  scope: z.string().trim().max(40),
  description: z.string().trim().max(400),
  amount: z.coerce.number().int().min(-10_000_000).max(100_000_000),
});
const schema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  kind: z.enum(["quote", "invoice"]),
  name: text(120),
  company: text(160),
  address: text(300),
  email: z.string().trim().max(254).email().optional().or(z.literal("")),
  phone: text(30),
  gstin: text(20),
  project: text(200),
  timeline: z.enum(["flexible", "standard", "rush"]),
  tax_rate: z.coerce.number().min(0).max(1),
  notes: text(2000),
  issued_on: date,
  due_on: date.optional().or(z.literal("")),
  advance_amount: z.coerce.number().int().min(1).max(100_000_000).optional().or(z.literal("")),
  items: z.string().transform((s, ctx) => {
    const r = z
      .array(item)
      .min(1)
      .max(30)
      .safeParse(JSON.parse(s || "[]"));
    if (!r.success) ctx.addIssue({ code: "custom", message: "Add at least one line with a service and amount." });
    return r.success ? r.data : [];
  }),
});

const back = (path: string, error: string) => redirect(`${path}?error=${encodeURIComponent(error)}`);

/** Create or update a quotation / invoice. */
export async function saveDocument(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(form));
  const where = form.get("id") ? `/admin/documents/${form.get("id")}/edit` : "/admin/documents/new";
  if (!parsed.success) back(where, parsed.error.issues[0]?.message ?? "Check the form.");
  const d = parsed.data!;
  const row = {
    kind: d.kind,
    client: { name: d.name, company: d.company, address: d.address, email: d.email, phone: d.phone, gstin: d.gstin },
    project: d.project || null,
    timeline: d.timeline,
    items: d.items,
    tax_rate: d.tax_rate,
    notes: d.notes || null,
    issued_on: d.issued_on,
    due_on: d.due_on || null,
    advance_amount: d.advance_amount || null,
  };
  const res = d.id
    ? await supabase.from("documents").update(row).eq("id", d.id).select("id").single()
    : await supabase.from("documents").insert(row).select("id").single();
  if (res.error) back(where, res.error.message);
  await audit(supabase, user, d.id ? "update" : "create", "documents", res.data!.id, { kind: d.kind });
  revalidatePath("/admin/documents");
  redirect(`/admin/documents/${res.data!.id}?done=saved`);
}

const idOnly = z.object({ id: z.string().uuid() });

/** Email the client a link to the document (admin-triggered only). */
export async function sendDocument(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const { id } = idOnly.parse(Object.fromEntries(form));
  const { data: doc } = await supabase.from("documents").select("*").eq("id", id).single<Doc & { id: string; token: string }>();
  if (!doc) back(`/admin/documents/${id}`, "Document not found.");
  if (!doc!.client.email) back(`/admin/documents/${id}`, "Add the client's email first (Edit).");
  try {
    await sendDocumentEmail({
      to: doc!.client.email!,
      name: doc!.client.name,
      kind: doc!.kind,
      number: doc!.number,
      total: money(totals(doc!).total),
      url: `${SITE}/d/${doc!.token}`,
    });
  } catch (e) {
    back(`/admin/documents/${id}`, e instanceof Error ? e.message : "Email failed.");
  }
  await supabase
    .from("documents")
    .update({ sent_at: new Date().toISOString(), ...(doc!.status === "draft" ? { status: "sent" } : {}) })
    .eq("id", id);
  await audit(supabase, user, "send", "documents", id, { kind: doc!.kind, number: doc!.number });
  revalidatePath("/admin/documents");
  redirect(`/admin/documents/${id}?done=sent`);
}

/** Quote → invoice with the same client and lines (edit before sending if billing in parts). */
export async function convertToInvoice(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const { id } = idOnly.parse(Object.fromEntries(form));
  const { data: q } = await supabase.from("documents").select("*").eq("id", id).eq("kind", "quote").single();
  if (!q) back(`/admin/documents/${id}`, "Only a quotation can be converted.");
  const today = todayIST();
  const { data, error } = await supabase
    .from("documents")
    .insert({
      kind: "invoice",
      client: q!.client,
      project: q!.project,
      timeline: q!.timeline,
      items: q!.items,
      tax_rate: q!.tax_rate,
      issued_on: today,
      due_on: addDays(today, 7),
      quote_id: id,
    })
    .select("id")
    .single();
  if (error) back(`/admin/documents/${id}`, error.message);
  if (q!.status === "sent" || q!.status === "draft") await supabase.from("documents").update({ status: "accepted" }).eq("id", id);
  await audit(supabase, user, "create", "documents", data!.id, { kind: "invoice", from_quote: id });
  revalidatePath("/admin/documents");
  redirect(`/admin/documents/${data!.id}/edit`);
}

export async function setDocumentStatus(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const { id, status } = z.object({ id: z.string().uuid(), status: z.enum(STATUSES) }).parse(Object.fromEntries(form));
  const { error } = await supabase.from("documents").update({ status }).eq("id", id);
  if (error) back(`/admin/documents/${id}`, error.message);
  await audit(supabase, user, "status", "documents", id, { status });
  revalidatePath("/admin/documents");
  redirect(`/admin/documents/${id}?done=updated`);
}

/** Opens (or closes) the balance payment on the client's link: done when the project is complete. Sends nothing. */
export async function setBalanceOpen(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const { id, open } = z.object({ id: z.string().uuid(), open: z.enum(["1", "0"]) }).parse(Object.fromEntries(form));
  const { error } = await supabase
    .from("documents")
    .update({ balance_open: open === "1" })
    .eq("id", id);
  if (error) back(`/admin/documents/${id}`, error.message);
  await audit(supabase, user, open === "1" ? "balance_open" : "balance_close", "documents", id);
  revalidatePath("/admin/documents");
  redirect(`/admin/documents/${id}?done=${open === "1" ? "balance" : "updated"}`);
}
