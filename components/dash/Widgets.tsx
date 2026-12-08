import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import Greeting from "./Greeting";

/** Dashboard card: a title row (with an optional link) over its content. `area` places it in the dashboard grid. */
export function Panel({
  id,
  title,
  href,
  link,
  area,
  className = "",
  children,
}: {
  id: string;
  title?: string;
  href?: string;
  link?: string;
  area: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={title ? id : undefined}
      style={{ gridArea: area }}
      className={`rise flex min-w-0 flex-col rounded-card bg-surface p-5 sm:p-6 ${className}`}
    >
      {title && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id={id} className="text-[17px] font-medium tracking-[-0.01em]">
            {title}
          </h2>
          {href && (
            <Link
              href={href}
              aria-label={link ?? `Open ${title}`}
              title={link}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:bg-raised hover:text-fg"
            >
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

/** The dashboard grid. Phones: one column, greeting first. Tablets: two. Desktop: the reference layout. */
export function DashGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-3 [grid-template-areas:'greet'_'chart'_'mix'_'break'_'rail'] sm:gap-4 md:grid-cols-2 md:[grid-template-areas:'greet_greet'_'chart_chart'_'break_mix'_'rail_rail'] xl:grid-cols-3 xl:[grid-template-areas:'chart_chart_greet'_'break_mix_greet'_'break_rail_rail']">
      {children}
    </div>
  );
}

/** Greeting card: an animated avatar with the person's initial, "Good morning, Name", a plain-language summary, two figures and actions. */
export function GreetCard({ name, summary, stats, actions }: { name: string; summary: ReactNode; stats: [number, string, string][]; actions?: ReactNode }) {
  return (
    <Panel id="greet" area="greet" className="items-stretch overflow-hidden !p-0">
      <div className="relative grid place-items-center overflow-hidden px-6 pb-6 pt-10">
        {/* decoration: the name is read out by the greeting below */}
        <span aria-hidden="true" className="avatar relative grid h-[92px] w-[92px] place-items-center rounded-full p-[3px]">
          <span className="relative grid h-full w-full place-items-center rounded-full bg-[rgb(var(--ink))] text-[38px] font-semibold text-white">
            {(name.trim().charAt(0) || "G").toUpperCase()}
          </span>
          <span className="absolute bottom-1 right-1 z-10 h-4 w-4 rounded-full border-[3px] border-[rgb(var(--surface))] bg-[rgb(var(--brand-green))]" />
        </span>
        <Greeting name={name} />
        <p className="mt-1 text-center text-[clamp(20px,2vw,26px)] font-medium tracking-[-0.03em]">Here&rsquo;s where things stand.</p>
      </div>
      <div className="mx-3 mb-3 flex flex-1 flex-col gap-4 rounded-[calc(var(--radius-card)-8px)] border border-line p-4 sm:p-5">
        <p className="text-[13px] font-medium text-muted">Today at a glance</p>
        <div className="text-[14px] leading-[1.55]">{summary}</div>
        <dl className="grid grid-cols-2 gap-3">
          {stats.map(([n, chip, label]) => (
            <div key={label} className="rounded-[16px] bg-[rgb(var(--input))] p-4">
              <dt className="sr-only">{label}</dt>
              <dd className="flex flex-wrap items-center gap-2 text-[26px] font-medium tabular-nums tracking-[-0.02em]">
                {n}
                <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-medium tracking-normal text-muted">{chip}</span>
              </dd>
              <p aria-hidden="true" className="mt-1 text-[13px] text-muted">
                {label}
              </p>
            </div>
          ))}
        </dl>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </Panel>
  );
}

/** A labelled row with a coloured rule at the left (the breakdown list). */
export function BreakRow({ tone, title, sub, value, note }: { tone: string; title: string; sub: string; value: string; note?: string }) {
  return (
    <li className="flex items-start justify-between gap-4 border-l-[3px] pl-3" style={{ borderColor: tone }}>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-medium">{title}</span>
        <span className="block truncate text-[13px] text-muted">{sub}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-[15px] font-medium tabular-nums">{value}</span>
        {note && <span className="block text-[12px] text-muted tabular-nums">{note}</span>}
      </span>
    </li>
  );
}

/**
 * A 270° gauge for one percentage (win rate, project progress). Without a value it shows an empty track and a dash,
 * never a made-up number. The value is text in the middle, so the colour never carries it alone.
 */
export function Gauge({ value, label, empty }: { value: number | null; label: string; empty: string }) {
  const r = 84;
  const c = 2 * Math.PI * r;
  const arc = 0.75 * c;
  const v = value === null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <figure className="relative mx-auto mt-6 w-full max-w-[280px]">
      <svg viewBox="0 0 220 200" className="w-full" aria-hidden="true">
        <defs>
          <pattern id={`hatch-${label.replace(/\W/g, "")}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="rgb(var(--brand-green-ink))" />
            <rect width="2" height="6" fill="rgb(255 255 255 / 0.22)" />
          </pattern>
        </defs>
        <g transform="rotate(135 110 110)">
          <circle cx="110" cy="110" r={r} fill="none" stroke="rgb(var(--fg) / 0.08)" strokeWidth="22" strokeLinecap="round" strokeDasharray={`${arc} ${c}`} />
          {v > 0 && (
            <circle
              cx="110"
              cy="110"
              r={r}
              fill="none"
              stroke={`url(#hatch-${label.replace(/\W/g, "")})`}
              strokeWidth="22"
              strokeLinecap="round"
              strokeDasharray={`${(arc * v) / 100} ${c}`}
              className="gauge-in"
            />
          )}
        </g>
      </svg>
      <figcaption className="absolute inset-x-0 top-[38%] flex flex-col items-center gap-2 text-center">
        <span className="text-[clamp(30px,3vw,40px)] font-medium tabular-nums tracking-[-0.03em]">{value === null ? "—" : `${Math.round(v)}%`}</span>
        <span className="rounded-full border border-line px-3 py-0.5 text-[12px] font-medium">{label}</span>
      </figcaption>
      <div aria-hidden="true" className="-mt-6 flex justify-between px-2 text-[12px] text-muted">
        <span>0%</span>
        <span>100%</span>
      </div>
      {/* below the arc, not inside it, so it never runs into the track */}
      {value === null && <p className="mt-3 text-center text-[13px] text-muted">{empty}</p>}
    </figure>
  );
}

/** Small "Pending"-style chip next to a card title. */
export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center rounded-full border border-line px-2 py-0.5 text-[11px] font-medium capitalize text-muted">{children}</span>
);

/** A thin progress bar with its number beside it. */
export function Progress({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className="flex items-center gap-3">
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[rgb(var(--fg)/0.08)]">
        <span className="bar-grow block h-full rounded-full bg-[rgb(var(--brand-green-ink))]" style={{ width: `${v}%` }} />
      </span>
      <span className="text-[13px] tabular-nums text-muted">{v}%</span>
    </span>
  );
}
