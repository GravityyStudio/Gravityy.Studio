// Quotation / invoice totals: npx tsx --tsconfig tsconfig.json scripts/check-docs.mts
import assert from "node:assert/strict";
import { addDays, itemsFor, totals } from "../lib/docs.ts";

const items = [{ service: "Web", scope: "Standard", description: "", amount: 100000 }];
assert.deepEqual(totals({ items, timeline: "standard", tax_rate: 0.18 }), { subtotal: 100000, adjustment: 0, tax: 18000, total: 118000 }); // the template's example
assert.deepEqual(totals({ items, timeline: "rush", tax_rate: 0.18 }), { subtotal: 100000, adjustment: 30000, tax: 23400, total: 153400 });
assert.deepEqual(totals({ items, timeline: "flexible", tax_rate: 0 }), { subtotal: 100000, adjustment: -10000, tax: 0, total: 90000 });
assert.equal(addDays("2026-12-12", 30), "2027-01-11");
const svc = [{ id: "web", name: "Website Development", desc: "d", prices: { lean: 1, standard: 2, advanced: 3 } }];
assert.deepEqual(itemsFor(svc, ["web", "nope"], "advanced"), [{ service: "Website Development", scope: "Advanced", description: "d", amount: 3 }]);
console.log("docs: ok");
