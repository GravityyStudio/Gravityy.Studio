import { CircleCheck } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import TrendChart from "@/components/dash/TrendChart";
import CardRail, { RailCard } from "@/components/dash/CardRail";
import { BreakRow, Chip, DashGrid, Gauge, GreetCard, Panel, Progress } from "@/components/dash/Widgets";
import { formatMinor, sumMoney } from "@/lib/billing";
import { plural, shortDate, since, weekly } from "@/lib/dash";
import { human, type Milestone } from "@/lib/resources";

export type Sub = { plan_id: string | null; amount_minor: number; currency: string; interval: string; current_period_end: string | null };
export type Inv = { id: string; number: number; total_minor: number; currency: string; created_at: string };
export type Project = { id: string; name: string; status: string; progress: number; due_date: string | null; milestones: Milestone[] | null };
export type Ticket = { id: string; subject: string; kind: string; priority: string; status: string; created_at: string };

/** The client overview, drawn from already-fetched rows (the page fetches them; the local preview passes samples). */
export default function PortalDashboard({
  name,
  sp,
  subs,
  invoices,
  projects,
  tickets,
  plans,
}: {
  name: string;
  sp: { paid?: string; denied?: string };
  subs: Sub[] | null;
  invoices: Inv[] | null;
  projects: Project[] | null;
  tickets: Ticket[] | null;
  plans: { id: string; name: string }[] | null;
}) {
  const I = invoices ?? [];
  const P = projects ?? [];
  const T = tickets ?? [];
  const active = P.filter((p) => p.status !== "delivered");
  const openT = T.filter((t) => t.status === "open" || t.status === "in_progress");
  const sub = subs?.[0];
  const latest = I[0];
  const next = active
    .flatMap((p) => (Array.isArray(p.milestones) ? p.milestones : []).filter((m) => !m.done).map((m) => ({ ...m, project: p.name })))
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"))[0];
  const avg = active.length ? active.reduce((s, p) => s + p.progress, 0) / active.length : null;
  const year = I.filter((i) => i.created_at >= since(365));

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {sp.paid && (
        <p role="status" className="rise flex items-center gap-3 rounded-[16px] border border-accent/40 bg-surface p-4 text-sm">
          <CircleCheck size={18} className="shrink-0 text-success" aria-hidden="true" />
          Payment received. Your invoice appears under Invoices as soon as the payment provider confirms it (usually a few seconds).
        </p>
      )}
      {sp.denied && (
        <p role="alert" className="rise rounded-[16px] border border-danger/40 bg-surface p-4 text-sm text-danger">
          That area is for admins only.
        </p>
      )}

      <DashGrid>
        <Panel id="chart" area="chart">
          <TrendChart title="Payments" trend={weekly(I)} empty="No payments yet. Each payment shows here by week." />
        </Panel>

        <GreetCard
          name={name}
          summary={
            <ul className="flex flex-col gap-1.5">
              <li>{active.length ? `${plural(active.length, "project")} in progress.` : "No projects in progress."}</li>
              {next && (
                <li>
                  Next milestone: {next.title} ({next.project}){next.due ? `, due ${shortDate(next.due)}` : ""}.
                </li>
              )}
              <li>{openT.length ? `${plural(openT.length, "request")} open with the studio.` : "Nothing open with the studio."}</li>
            </ul>
          }
          stats={[
            [openT.length, "Open", "Tickets and requests"],
            [active.length, "Active", "Projects"],
          ]}
          actions={
            <>
              <Link href="/portal/requests#new" className="btn btn-primary min-h-[44px] !px-5 text-sm">
                Request work
              </Link>
              <Link
                href="/portal/tickets#new"
                className="inline-flex min-h-[44px] items-center rounded-full border border-line px-5 text-sm font-medium hover:bg-raised"
              >
                Get support
              </Link>
            </>
          }
        />

        <Panel id="break-h" title="Your plan" href="/portal/billing" link="Plan and billing" area="break">
          <ul className="flex flex-col gap-4">
            <BreakRow
              tone="rgb(var(--brand-green-ink))"
              title={sub ? (plans?.find((p) => p.id === sub.plan_id)?.name ?? "Retainer") : "No plan"}
              sub={sub ? `${sub.interval === "year" ? "Yearly" : "Monthly"} plan` : "Choose one under Plan & billing"}
              value={sub ? formatMinor(sub.amount_minor, sub.currency) : "—"}
              note={sub ? `per ${sub.interval}` : undefined}
            />
            <BreakRow
              tone="rgb(var(--fg) / 0.45)"
              title="Renews"
              sub={sub?.current_period_end ? "Next billing date" : "No renewal scheduled"}
              value={sub?.current_period_end ? shortDate(sub.current_period_end) : "—"}
            />
            <BreakRow
              tone="rgb(var(--fg) / 0.2)"
              title="Latest invoice"
              sub={latest ? `#${latest.number}, ${shortDate(latest.created_at)}` : "No invoices yet"}
              value={latest ? formatMinor(latest.total_minor, latest.currency) : "—"}
            />
          </ul>
          <Gauge value={avg} label="Project progress" empty="Shows once a project is under way." />
        </Panel>

        <Panel id="mix-h" title="Billing" href="/portal/invoices" link="All invoices" area="mix" className="md:self-start xl:self-stretch">
          <p className="text-[clamp(28px,3vw,36px)] font-medium tabular-nums tracking-[-0.03em]">
            {sumMoney(year.map((i) => ({ currency: i.currency, minor: i.total_minor })))}
          </p>
          <p className="text-[13px] text-muted">Paid in the last 12 months</p>
          <dl className="mt-auto grid grid-cols-2 gap-3 pt-6">
            <div className="rounded-[16px] bg-[rgb(var(--input))] p-4">
              <dt className="text-[13px] text-muted">Invoices</dt>
              <dd className="mt-1 text-[17px] font-medium tabular-nums">{I.length}</dd>
            </div>
            <div className="rounded-[16px] bg-[rgb(var(--input))] p-4">
              <dt className="text-[13px] text-muted">Projects delivered</dt>
              <dd className="mt-1 text-[17px] font-medium tabular-nums">{P.length - active.length}</dd>
            </div>
          </dl>
        </Panel>

        <Panel id="rail" area="rail">
          <CardRail
            tabs={[
              {
                label: "Projects",
                href: "/portal/projects",
                empty: "No projects yet. Once work starts, its progress shows here.",
                cards: P.map((p) => (
                  <RailCard key={p.id} href="/portal/projects" title={p.name} sub={human(p.status)}>
                    <Progress value={p.progress} />
                    <span className="text-muted">{p.due_date ? `Due ${shortDate(p.due_date)}` : "No due date"}</span>
                  </RailCard>
                )),
              },
              {
                label: "Tickets",
                href: "/portal/tickets",
                empty: "No tickets or requests yet.",
                cards: T.map((t) => (
                  <RailCard
                    key={t.id}
                    href={t.kind === "request" ? "/portal/requests" : "/portal/tickets"}
                    title={t.subject}
                    sub={`${human(t.kind)}, ${shortDate(t.created_at)}`}
                  >
                    <span className="flex flex-wrap gap-2">
                      <Chip>{human(t.status)}</Chip>
                      <Chip>{human(t.priority)} priority</Chip>
                    </span>
                  </RailCard>
                )),
              },
              {
                label: "Invoices",
                href: "/portal/invoices",
                empty: "No invoices yet.",
                cards: I.slice(0, 12).map((i) => (
                  <RailCard key={i.id} href={`/portal/invoices/${i.id}`} title={`Invoice #${i.number}`} sub={shortDate(i.created_at)}>
                    <span className="text-[20px] font-medium tabular-nums text-fg">{formatMinor(i.total_minor, i.currency)}</span>
                  </RailCard>
                )),
              },
            ]}
          />
        </Panel>
      </DashGrid>
    </div>
  );
}
