import PortalDashboard, { type Inv, type Project, type Sub, type Ticket } from "@/components/dash/PortalDashboard";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Overview" };

/** Client overview (RLS: own rows only): payments, plan, projects and tickets, in the dashboard layout. */
export default async function PortalOverview({ searchParams }: { searchParams: Promise<{ paid?: string; denied?: string }> }) {
  const sp = await searchParams;
  const { supabase, profile } = await requireUser("/portal");
  const [{ data: subs }, { data: invoices }, { data: projects }, { data: tickets }, { data: plans }] = await Promise.all([
    supabase.from("subscriptions").select("plan_id, amount_minor, currency, interval, current_period_end").eq("status", "active").returns<Sub[]>(),
    supabase.from("invoices").select("id, number, total_minor, currency, created_at").order("created_at", { ascending: false }).returns<Inv[]>(),
    supabase.from("projects").select("id, name, status, progress, due_date, milestones").order("updated_at", { ascending: false }).returns<Project[]>(),
    supabase.from("tickets").select("id, subject, kind, priority, status, created_at").order("created_at", { ascending: false }).limit(12).returns<Ticket[]>(),
    supabase.from("plans").select("id, name").returns<{ id: string; name: string }[]>(),
  ]);
  return (
    <PortalDashboard
      name={profile.full_name?.split(" ")[0] ?? ""}
      sp={sp}
      subs={subs}
      invoices={invoices}
      projects={projects}
      tickets={tickets}
      plans={plans}
    />
  );
}
