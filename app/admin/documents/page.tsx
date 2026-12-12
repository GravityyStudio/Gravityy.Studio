import Link from "@/components/ui/SmartLink";
import { requireAdmin } from "@/lib/auth";
import { fmtDate, money, totals, type Doc } from "@/lib/docs";

export const metadata = { title: "Quotes & invoices" };

/** Quotations and invoices made from the studio templates. */
export default async function Documents({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { supabase } = await requireAdmin();
  const { kind } = await searchParams;
  let q = supabase
    .from("documents")
    .select("id, kind, number, status, client, timeline, items, tax_rate, issued_on, sent_at")
    .order("created_at", { ascending: false })
    .limit(300);
  if (kind === "quote" || kind === "invoice") q = q.eq("kind", kind);
  const { data } = await q;
  const rows = (data ?? []) as unknown as (Doc & { id: string; sent_at: string | null })[];
  const tab = (k: string | undefined, label: string) => (
    <Link
      href={k ? `/admin/documents?kind=${k}` : "/admin/documents"}
      className={`rounded-full px-4 py-2 text-sm ${kind === k ? "bg-fg text-bg" : "border border-[rgb(var(--line-strong))]"}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em]">Quotes &amp; invoices</h1>
          <p className="mt-1 text-sm text-muted">Make a quotation, send it, then turn it into an invoice when the work is done.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/documents/new?kind=quote" className="btn btn-primary">
            New quotation
          </Link>
          <Link href="/admin/documents/new?kind=invoice" className="btn btn-ghost">
            New invoice
          </Link>
        </div>
      </div>
      <div className="flex gap-2">
        {tab(undefined, "All")}
        {tab("quote", "Quotations")}
        {tab("invoice", "Invoices")}
      </div>
      {rows.length ? (
        <div className="overflow-x-auto rounded-[20px] border border-[rgb(var(--line-strong))]">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                {["Number", "Client", "Total", "Date", "Status"].map((h) => (
                  <th key={h} className="px-5 py-3 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="border-t border-[rgb(var(--line-strong))] hover:bg-raised/60">
                  <td className="px-5 py-4">
                    <Link href={`/admin/documents/${d.id}`} className="font-mono underline-offset-4 hover:underline">
                      {d.number}
                    </Link>
                  </td>
                  <td className="max-w-[240px] truncate px-5 py-4">
                    {d.client.name || "—"}
                    {d.client.company ? ` · ${d.client.company}` : ""}
                  </td>
                  <td className="px-5 py-4 tabular-nums">{money(totals(d).total)}</td>
                  <td className="px-5 py-4 text-muted">{fmtDate(d.issued_on)}</td>
                  <td className="px-5 py-4 capitalize">{d.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="py-14 text-center text-sm text-muted">Nothing here yet.</p>
      )}
    </div>
  );
}
