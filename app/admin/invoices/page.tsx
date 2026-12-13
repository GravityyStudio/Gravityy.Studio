import { RefreshCw } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import InvoiceTable from "@/components/app/InvoiceTable";
import { syncRazorpay } from "./actions";

export const metadata = { title: "Invoices" };

export default async function AdminInvoices({ searchParams }: { searchParams: Promise<{ synced?: string; checked?: string; error?: string }> }) {
  const { synced, checked, error } = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("invoices")
    .select("id, number, email, plan_id, provider, currency, total_minor, status, created_at, snapshot")
    .order("created_at", { ascending: false })
    .limit(500);
  return (
    <div className="flex flex-col gap-5">
      <form action={syncRazorpay} className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Every paid plan, advance and balance gets an invoice here. Payments are recorded at checkout and by the Razorpay webhook; this button catches any that
          were missed in the last 30 days.
        </p>
        <button className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line px-4 text-sm font-medium hover:bg-raised">
          <RefreshCw size={15} aria-hidden="true" /> Check Razorpay for missed payments
        </button>
      </form>
      {synced !== undefined && (
        <p role="status" className="text-sm text-success">
          Checked {checked} captured payment{checked === "1" ? "" : "s"}: {synced === "0" ? "nothing was missing." : `${synced} added.`}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <InvoiceTable rows={(data ?? []) as never} />
    </div>
  );
}
