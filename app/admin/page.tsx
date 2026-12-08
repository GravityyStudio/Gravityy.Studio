import AdminDashboard, { type Audit, type Inv, type Lead, type Project, type Sub, type Ticket } from "@/components/dash/AdminDashboard";
import { requireAdmin } from "@/lib/auth";
import { since } from "@/lib/dash";

/** Studio overview: every figure comes from live rows (RLS: admins read all); nothing is filled in when there is no data. */
export default async function AdminOverview() {
  const { supabase, profile } = await requireAdmin();
  const [{ data: subs }, { data: leads }, { data: invoices }, { data: projects }, { data: tickets }, { data: log }] = await Promise.all([
    supabase.from("subscriptions").select("amount_minor, currency, interval").eq("status", "active").returns<Sub[]>(),
    supabase
      .from("leads")
      .select("id, name, company, stage, value_minor, currency, created_at, updated_at")
      .order("updated_at", { ascending: false })
      .returns<Lead[]>(),
    supabase
      .from("invoices")
      .select("id, number, email, total_minor, currency, created_at")
      .gte("created_at", since(371))
      .order("created_at", { ascending: false })
      .returns<Inv[]>(),
    supabase
      .from("projects")
      .select("id, name, status, progress, due_date")
      .neq("status", "delivered")
      .order("updated_at", { ascending: false })
      .limit(12)
      .returns<Project[]>(),
    supabase
      .from("tickets")
      .select("id, subject, priority, status, created_at")
      .in("status", ["open", "in_progress"])
      .order("created_at", { ascending: false })
      .returns<Ticket[]>(),
    supabase.from("audit_log").select("id, actor_email, action, entity, created_at").order("created_at", { ascending: false }).limit(10).returns<Audit[]>(),
  ]);
  return (
    <AdminDashboard
      name={profile.full_name?.split(" ")[0] ?? ""}
      subs={subs}
      leads={leads}
      invoices={invoices}
      projects={projects}
      tickets={tickets}
      log={log}
    />
  );
}
