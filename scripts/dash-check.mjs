// Run: node scripts/dash-check.mjs   (checks the weekly money buckets behind the dashboard charts)
import assert from "node:assert/strict";
import { weekly, WEEKS } from "../lib/dash.ts";

const now = new Date("2026-12-09T10:00:00Z"); // a Wednesday
const t = weekly(
  [
    { created_at: "2026-12-07T00:00:00Z", total_minor: 500, currency: "INR" }, // this week's Monday
    { created_at: "2026-12-06T23:59:59Z", total_minor: 300, currency: "INR" }, // last week's Sunday
    { created_at: "2026-12-08T12:00:00Z", total_minor: 100, currency: "USD" },
    { created_at: "2024-01-01T00:00:00Z", total_minor: 999, currency: "INR" }, // too old: ignored
  ],
  now,
);
assert.equal(t.weeks.length, WEEKS);
assert.equal(t.weeks.at(-1), "2026-12-07");
assert.deepEqual(t.series.INR.slice(-2), [300, 500]);
assert.equal(t.series.INR.reduce((a, b) => a + b), 800);
assert.equal(t.series.USD.at(-1), 100);
console.log("dash checks passed");
