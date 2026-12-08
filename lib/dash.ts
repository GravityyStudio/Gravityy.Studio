const DAY = 86_400_000;
export const WEEKS = 52;

/** Monday 00:00 UTC of the week holding `d`. */
const weekStart = (d: Date) => {
  const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return t - ((new Date(t).getUTCDay() + 6) % 7) * DAY;
};

export type Trend = { weeks: string[]; series: Record<string, number[]> };

/** Money per week for the last 52 weeks (this week last), one series per currency. Older rows are ignored. */
export function weekly(rows: { created_at: string; total_minor: number; currency: string }[], now = new Date()): Trend {
  const start = weekStart(now) - (WEEKS - 1) * 7 * DAY;
  const weeks = Array.from({ length: WEEKS }, (_, i) => new Date(start + i * 7 * DAY).toISOString().slice(0, 10));
  const series: Record<string, number[]> = {};
  for (const r of rows) {
    const i = Math.floor((Date.parse(r.created_at) - start) / (7 * DAY));
    if (i >= 0 && i < WEEKS) (series[r.currency] ??= Array(WEEKS).fill(0))[i] += r.total_minor;
  }
  return { weeks, series };
}

export const since = (days: number) => new Date(Date.now() - days * DAY).toISOString();
export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
