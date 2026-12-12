import { notFound } from "next/navigation";
import Link from "@/components/ui/SmartLink";
import DocSheet from "@/components/docs/DocSheet";
import { requireAdmin } from "@/lib/auth";
import { STATUSES, fmtDate, type Doc } from "@/lib/docs";
import { convertToInvoice, sendDocument, setDocumentStatus } from "../actions";

export const metadata = { title: "Document" };

const DONE: Record<string, string> = { saved: "Saved.", sent: "Sent to the client.", updated: "Status updated." };

export default async function DocumentView({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { done, error } = await searchParams;
  const { data } = await supabase.from("documents").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const doc = { ...(data as unknown as Doc & { id: string; token: string; sent_at: string | null; quote_id: string | null }), tax_rate: Number(data.tax_rate) };
  const link = `/d/${doc.token}`;
  const email = doc.client.email;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/documents" className="text-sm text-muted hover:text-fg">
            ← Quotes &amp; invoices
          </Link>
          <h1 className="mt-1 text-2xl font-medium tracking-[-0.02em]">{doc.number}</h1>
          <p className="mt-1 text-sm text-muted">
            <span className="capitalize">{doc.status}</span>
            {doc.sent_at ? ` · emailed to the client ${fmtDate(doc.sent_at.slice(0, 10))}` : " · not emailed yet: press Send to client"}
            {doc.quote_id && (
              <>
                {" · "}
                <Link href={`/admin/documents/${doc.quote_id}`} className="underline underline-offset-4">
                  from quotation
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/admin/documents/${doc.id}/edit`} className="btn btn-ghost">
            Edit
          </Link>
          <a href={`${link}?pdf=1`} target="_blank" rel="noopener" className="btn btn-ghost">
            Download PDF
          </a>
          <form action={sendDocument}>
            <input type="hidden" name="id" value={doc.id} />
            <button className="btn btn-primary" disabled={!email} title={email ? `Email the link to ${email}` : "Add the client's email first"}>
              {doc.sent_at ? "Send again" : "Send to client"}
            </button>
          </form>
          {doc.kind === "quote" && (
            <form action={convertToInvoice}>
              <input type="hidden" name="id" value={doc.id} />
              <button className="btn btn-ghost">Convert to invoice</button>
            </form>
          )}
        </div>
      </div>
      {done && DONE[done] && <p className="text-sm text-success">{DONE[done]}</p>}
      {error && <p className="text-sm text-[rgb(var(--danger))]">{error}</p>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <p className="text-muted">
          Client link:{" "}
          <a href={link} target="_blank" rel="noopener" className="font-mono text-fg underline underline-offset-4">
            {link.slice(0, 14)}…
          </a>
          {email ? ` · goes to ${email}` : ""}
        </p>
        <form action={setDocumentStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={doc.id} />
          <label htmlFor="status" className="text-muted">
            Mark as (changes the label only, sends nothing)
          </label>
          <select id="status" name="status" defaultValue={doc.status} className="rounded-xl border border-[rgb(var(--line-strong))] bg-transparent px-2 py-1.5">
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button className="btn btn-ghost">Save status</button>
        </form>
      </div>
      <div className="overflow-x-auto rounded-[20px] bg-[#e9e9e4] p-6">
        <div className="w-fit shadow-xl">
          <DocSheet doc={doc} gstin={process.env.STUDIO_GSTIN} />
        </div>
      </div>
    </div>
  );
}
