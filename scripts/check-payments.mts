// Run: npx jiti scripts/check-payments.mts
import assert from "node:assert/strict";
import { dueNow, paySchedule } from "../lib/docs";

// 50% by default, the studio's amount when set, never more than the total
assert.deepEqual(paySchedule(100000), { advance: 50000, balance: 50000 });
assert.deepEqual(paySchedule(100000, 30000), { advance: 30000, balance: 70000 });
assert.deepEqual(paySchedule(100000, 250000), { advance: 100000, balance: 0 });

const d = { total: 100000, advanceAmount: null, balanceOpen: false };
assert.deepEqual(dueNow({ ...d, paid: 0 }), { stage: "advance", amount: 50000 });
assert.deepEqual(dueNow({ ...d, paid: 20000 }), { stage: "advance", amount: 30000 }); // advance raised after a part payment
assert.equal(dueNow({ ...d, paid: 50000 }), null); // balance waits for completion
assert.deepEqual(dueNow({ ...d, paid: 50000, balanceOpen: true }), { stage: "balance", amount: 50000 });
assert.equal(dueNow({ ...d, paid: 100000, balanceOpen: true }), null); // fully paid
console.log("payments: ok");
