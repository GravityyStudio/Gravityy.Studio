"use client";
import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatMinor } from "@/lib/billing";
import type { Trend } from "@/lib/dash";

const RANGES = [
  ["3M", 13],
  ["6M", 26],
  ["1Y", 52],
] as const;
const W = 1000;
const H = 260;
const weekLabel = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * Money per week as an area chart: the range total, its change against the period before, and a crosshair with the
 * week's figure on hover or arrow keys. One currency at a time (chips when there is more than one). A table of the
 * same numbers is there for screen readers. With no payments it says so instead of drawing invented data.
 */
export default function TrendChart({ title, trend, empty }: { title: string; trend: Trend; empty: string }) {
  const currencies = Object.keys(trend.series).sort((a, b) => sum(trend.series[b]) - sum(trend.series[a]));
  const [cur, setCur] = useState(currencies[0] ?? "INR");
  const [range, setRange] = useState<number>(26);
  const [hover, setHover] = useState<number | null>(null);

  const all = trend.series[cur] ?? Array(trend.weeks.length).fill(0);
  const vals = all.slice(-range);
  const weeks = trend.weeks.slice(-range);
  const total = sum(vals);
  const prev = range < all.length ? sum(all.slice(-2 * range, -range)) : 0;
  const change = prev > 0 ? ((total - prev) / prev) * 100 : null;
  const max = Math.max(...vals);
  const blank = max === 0;

  const { line, area, xs, ys } = useMemo(() => {
    const top = blank ? 1 : max * 1.15;
    const xs = vals.map((_, i) => (vals.length === 1 ? W / 2 : (i / (vals.length - 1)) * W));
    const ys = vals.map((v) => H - (v / top) * H);
    const line = xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
    return { line, area: `${line} L${W},${H} L0,${H} Z`, xs, ys };
  }, [vals, max, blank]);

  // month names under the first week of each month
  const ticks = weeks.flatMap((w, i) =>
    i === 0 || w.slice(5, 7) !== weeks[i - 1].slice(5, 7)
      ? [[i, new Date(w + "T00:00:00Z").toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })] as const]
      : [],
  );
  const step = range === 52 ? 2 : 1; // a phone shows every other month for a full year

  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect();
    setHover(Math.round(((clientX - r.left) / r.width) * (vals.length - 1)));
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="chart-h" className="text-[17px] font-medium tracking-[-0.01em]">
            {title}
          </h2>
          <p className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-[clamp(28px,3.4vw,40px)] font-medium tabular-nums tracking-[-0.03em]">{formatMinor(total, cur)}</span>
            {change !== null && (
              <span className="inline-flex items-center gap-1 text-[13px] font-medium tabular-nums">
                {change >= 0 ? (
                  <ArrowUpRight size={15} aria-hidden="true" className="text-success" />
                ) : (
                  <ArrowDownRight size={15} aria-hidden="true" className="text-danger" />
                )}
                <span className="sr-only">{change >= 0 ? "Up" : "Down"}</span>
                {Math.abs(change).toFixed(1)}%<span className="font-normal text-muted"> vs previous {RANGES.find(([, n]) => n === range)?.[0]}</span>
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {currencies.length > 1 && (
            <div role="group" aria-label="Currency" className="flex gap-1">
              {currencies.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={c === cur}
                  onClick={() => setCur(c)}
                  className={`min-h-[36px] rounded-full px-3 text-[13px] font-medium ${c === cur ? "bg-fg text-bg" : "text-muted hover:bg-raised"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <div role="group" aria-label="Time range" className="flex gap-1 rounded-full bg-[rgb(var(--input))] p-1">
            {RANGES.map(([l, n]) => (
              <button
                key={l}
                type="button"
                aria-pressed={n === range}
                onClick={() => (setRange(n), setHover(null))}
                className={`min-h-[36px] min-w-[44px] rounded-full px-3 text-[13px] font-medium transition-colors ${n === range ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.12)]" : "text-muted hover:text-fg"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="relative mt-6 min-h-[200px] flex-1 touch-pan-y rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--focus))]"
        tabIndex={0}
        role="group"
        aria-label={
          blank
            ? `${title}: ${empty}`
            : `${title}, weekly, ${weeks[0] && weekLabel(weeks[0])} to ${weekLabel(weeks[weeks.length - 1])}. Total ${formatMinor(total, cur)}. Use the arrow keys to read each week.`
        }
        onPointerMove={(e) => !blank && pick(e.clientX, e.currentTarget)}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (blank || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          e.preventDefault();
          setHover((h) => Math.max(0, Math.min(vals.length - 1, (h ?? vals.length) + (e.key === "ArrowLeft" ? -1 : 1))));
        }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--brand-green))" stopOpacity="0.55" />
              <stop offset="100%" stopColor="rgb(var(--brand-green))" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          {/* recessive comb: one hairline per week, like the reference's background bars */}
          {xs.map((x, i) => (
            <line key={i} x1={x} x2={x} y1={0} y2={H} stroke="rgb(var(--fg) / 0.06)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={0} x2={W} y1={H} y2={H} stroke="rgb(var(--fg) / 0.18)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {!blank && <path d={area} fill="url(#trend-fill)" />}
          {!blank && (
            <path d={line} fill="none" stroke="rgb(var(--brand-green-ink))" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          )}
          {hover !== null && (
            <line
              x1={xs[hover]}
              x2={xs[hover]}
              y1={0}
              y2={H}
              stroke="rgb(var(--fg) / 0.45)"
              strokeWidth="1"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        {hover !== null && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-[rgb(var(--brand-green-ink))]"
              style={{ left: `${(xs[hover] / W) * 100}%`, top: `${(ys[hover] / H) * 100}%` }}
            />
            <span
              role="status"
              className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-[12px] bg-fg px-3 py-2 text-[12px] text-bg shadow-lg"
              style={{ left: `${(xs[hover] / W) * 100}%`, transform: `translateX(${hover > vals.length / 2 ? "-105%" : "5%"})` }}
            >
              <span className="block opacity-70">Week of {weekLabel(weeks[hover])}</span>
              <span className="block text-[14px] font-medium tabular-nums">{formatMinor(vals[hover], cur)}</span>
            </span>
          </>
        )}
        {blank && <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted">{empty}</p>}
      </div>

      <div aria-hidden="true" className="relative mt-3 h-4 text-[11px] text-muted">
        {ticks.map(([i, m], k) => (
          <span key={i} className={`absolute -translate-x-1/2 ${k % step ? "hidden sm:inline" : ""}`} style={{ left: `${(xs[i] / W) * 100}%` }}>
            {m}
          </span>
        ))}
      </div>

      {!blank && (
        <table className="sr-only">
          <caption>{title}, by week</caption>
          <thead>
            <tr>
              <th scope="col">Week of</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w, i) => (
              <tr key={w}>
                <td>{weekLabel(w)}</td>
                <td>{formatMinor(vals[i], cur)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function sum(a: number[]) {
  return a.reduce((s, v) => s + v, 0);
}
