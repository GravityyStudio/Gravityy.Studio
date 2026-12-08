import Link from "@/components/ui/SmartLink";
import TrendChart from "@/components/dash/TrendChart";
import CardRail, { RailCard } from "@/components/dash/CardRail";
import { BreakRow, Chip, DashGrid, Gauge, GreetCard, Panel, Progress } from "@/components/dash/Widgets";
import { formatMinor, sumMoney } from "@/lib/billing";
import { plural, shortDate, since, weekly } from "@/lib/dash";
import { STAGES, human } from "@/lib/resources";

export type Sub = { amount_minor: number; currency: string; interval: string };
export type Lead = {
  id: string;
  name: string;
  company: string | null;
  stage: string;
  value_minor: number;
  currency: string;
  created_at: string;
  updated_at: string;
};
export type Inv = { id: string; number: number; email: string | null; total_minor: number; currency: string; created_at: string };
export type Project = { id: string; name: string; status: string; progress: number; due_date: string | null };
export type Ticket = { id: string; subject: string; priority: string; status: string; created_at: string };
export type Audit = { id: number; actor_email: string | null; action: string; entity: string; created_at: string };

// Stage rules: open stages in ink at rising strength, won in the success colour, lost faded. Names are always written.
const TONE: Record<string, string> = {
  new: "rgb(var(--fg) / 0.25)",
  contacted: "rgb(var(--fg) / 0.45)",
  qualified: "rgb(var(--fg) / 0.65)",
  proposal: "rgb(var(--brand-green-ink))",
  won: "rgb(var(--success))",
  lost: "rgb(var(--fg) / 0.12)",
};

/** The overview, drawn from already-fetched rows (the page fetches them; the local preview passes samples). */
export default function AdminDashboard({
  name,
  subs,
  leads,
  invoices,
  projects,
  tickets,
  log,
}: {
  name: string;
  subs: Sub[] | null;
  leads: Lead[] | null;
  invoices: Inv[] | null;
  projects: Project[] | null;
  tickets: Ticket[] | null;
  log: Audit[] | null;
}) {
  const L = leads ?? [];
  const open = L.filter((l) => l.stage !== "won" && l.stage !== "lost");
  const won = L.filter((l) => l.stage === "won").length;
  const lost = L.filter((l) => l.stage === "lost").length;
  const fresh = L.filter((l) => l.created_at >= since(7)).length;
  const T = tickets ?? [];
  const urgent = T.filter((t) => t.priority === "urgent" || t.priority === "high").length;
  const I = invoices ?? [];
  const last30 = I.filter((i) => i.created_at >= since(30));
  const mrr = sumMoney((subs ?? []).map((s) => ({ currency: s.currency, minor: s.interval === "year" ? s.amount_minor / 12 : s.amount_minor })));
  const pipeline = sumMoney(open.map((l) => ({ currency: l.currency, minor: l.value_minor })));

  return (
    <DashGrid>
      <Panel id="chart" area="chart">
        <TrendChart title="Revenue" trend={weekly(I)} empty="No payments yet. Revenue appears here week by week once clients pay." />
      </Panel>

      <GreetCard
        name={name}
        summary={
          <ul className="flex flex-col gap-1.5">
            <li>
              {open.length ? `${plural(open.length, "open lead")} worth ${pipeline}` : "No open leads"}
              {fresh ? `, ${fresh} new this week.` : "."}
            </li>
            <li>{T.length ? `${plural(T.length, "ticket")} waiting${urgent ? `, ${urgent} high or urgent` : ""}.` : "No tickets waiting."}</li>
            <li>
              {last30.length
                ? `${plural(last30.length, "payment")} in the last 30 days: ${sumMoney(last30.map((i) => ({ currency: i.currency, minor: i.total_minor })))}.`
                : "No payments in the last 30 days."}
            </li>
          </ul>
        }
        stats={[
          [T.length, "Open", "Tickets to answer"],
          [fresh, "7 days", "New leads"],
        ]}
        actions={
          <>
            <Link href="/admin/leads" className="btn btn-primary min-h-[44px] !px-5 text-sm">
              Lead board
            </Link>
            <Link
              href="/admin/tickets"
              className="inline-flex min-h-[44px] items-center rounded-full border border-line px-5 text-sm font-medium hover:bg-raised"
            >
              Tickets
            </Link>
          </>
        }
      />

      <Panel id="break-h" title="Pipeline breakdown" href="/admin/leads" link="Open the lead board" area="break">
        <ul className="flex flex-col gap-4">
          {STAGES.map((s) => {
            const rows = L.filter((l) => l.stage === s);
            return (
              <BreakRow
                key={s}
                tone={TONE[s]}
                title={human(s)}
                sub={plural(rows.length, "lead")}
                value={sumMoney(rows.map((l) => ({ currency: l.currency, minor: l.value_minor })))}
                note={L.length ? `${Math.round((rows.length / L.length) * 100)}% of leads` : undefined}
              />
            );
          })}
        </ul>
        <Gauge value={won + lost ? (won / (won + lost)) * 100 : null} label="Win rate" empty="Shows once a lead is won or lost." />
      </Panel>

      <Panel id="mix-h" title="Recurring revenue" href="/admin/subscriptions" link="All subscriptions" area="mix" className="md:self-start xl:self-stretch">
        <p className="text-[clamp(28px,3vw,36px)] font-medium tabular-nums tracking-[-0.03em]">{mrr}</p>
        <p className="text-[13px] text-muted">Monthly recurring revenue, from {plural(subs?.length ?? 0, "active subscription")}</p>
        <dl className="mt-auto grid grid-cols-2 gap-3 pt-6">
          <div className="rounded-[16px] bg-[rgb(var(--input))] p-4">
            <dt className="text-[13px] text-muted">Paid, last 12 months</dt>
            <dd className="mt-1 text-[17px] font-medium tabular-nums">{sumMoney(I.map((i) => ({ currency: i.currency, minor: i.total_minor })))}</dd>
          </div>
          <div className="rounded-[16px] bg-[rgb(var(--input))] p-4">
            <dt className="text-[13px] text-muted">Open pipeline</dt>
            <dd className="mt-1 text-[17px] font-medium tabular-nums">{pipeline}</dd>
          </div>
        </dl>
      </Panel>

      <Panel id="rail" area="rail">
        <CardRail
          tabs={[
            {
              label: "Leads",
              href: "/admin/leads",
              empty: "No leads yet. Enquiries from the site land here.",
              cards: L.slice(0, 12).map((l) => (
                <RailCard key={l.id} href="/admin/leads" title={l.name} sub={l.company ?? "No company"}>
                  <span className="text-[20px] font-medium tabular-nums text-fg">
                    {l.value_minor ? formatMinor(l.value_minor, l.currency) : "No value set"}
                  </span>
                  <span className="flex items-center justify-between gap-2 text-muted">
                    <Chip>{human(l.stage)}</Chip> {shortDate(l.updated_at)}
                  </span>
                </RailCard>
              )),
            },
            {
              label: "Projects",
              href: "/admin/projects",
              empty: "No active projects.",
              cards: (projects ?? []).map((p) => (
                <RailCard key={p.id} href="/admin/projects" title={p.name} sub={human(p.status)}>
                  <Progress value={p.progress} />
                  <span className="text-muted">{p.due_date ? `Due ${shortDate(p.due_date)}` : "No due date"}</span>
                </RailCard>
              )),
            },
            {
              label: "Tickets",
              href: "/admin/tickets",
              empty: "No tickets waiting.",
              cards: T.slice(0, 12).map((t) => (
                <RailCard key={t.id} href="/admin/tickets" title={t.subject} sub={`Opened ${shortDate(t.created_at)}`}>
                  <span className="flex flex-wrap gap-2">
                    <Chip>{human(t.priority)} priority</Chip>
                    <Chip>{human(t.status)}</Chip>
                  </span>
                </RailCard>
              )),
            },
            {
              label: "Invoices",
              href: "/admin/invoices",
              empty: "No invoices in the last 12 months.",
              cards: I.slice(0, 12).map((i) => (
                <RailCard key={i.id} href={`/portal/invoices/${i.id}`} title={`#${i.number}`} sub={i.email ?? "No email"}>
                  <span className="text-[20px] font-medium tabular-nums text-fg">{formatMinor(i.total_minor, i.currency)}</span>
                  <span className="text-muted">{shortDate(i.created_at)}</span>
                </RailCard>
              )),
            },
            {
              label: "Activity",
              href: "/admin/audit-log",
              empty: "No activity yet.",
              cards: (log ?? []).map((a) => (
                <RailCard key={a.id} href="/admin/audit-log" title={human(a.action)} sub={a.entity}>
                  <span className="truncate text-muted">{a.actor_email ?? "System"}</span>
                  <span className="text-muted">{new Date(a.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                </RailCard>
              )),
            },
          ]}
        />
      </Panel>
    </DashGrid>
  );
}
