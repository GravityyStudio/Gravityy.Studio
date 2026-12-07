// Run: node scripts/security-check.mjs   (no server, database or network needed)
import assert from "node:assert/strict";
import { isPublicIp, assertSafeUrl } from "../lib/discovery/fetcher.ts";

const PRIVATE = ["127.0.0.1", "10.0.0.5", "169.254.169.254", "192.168.1.1", "::1", "::", "fd00::1", "fe80::1", "ff02::1",
  "::ffff:127.0.0.1", "::ffff:7f00:1", "::ffff:a9fe:a9fe", "::7f00:1", "64:ff9b::7f00:1", "2002:7f00:1::", "2001::1", "2001:db8::1", "fec0::1"];
for (const ip of PRIVATE) assert.equal(isPublicIp(ip), false, `${ip} must be blocked`);
for (const ip of ["8.8.8.8", "93.184.216.34", "2606:4700:4700::1111", "2001:4860:4860::8888"]) assert.equal(isPublicIp(ip), true, `${ip} must be allowed`);
for (const u of ["http://[::ffff:127.0.0.1]/", "http://[::ffff:169.254.169.254]/", "http://2130706433/", "http://0x7f.1/", "file:///etc/passwd"])
  await assert.rejects(assertSafeUrl(u), undefined, `${u} must be rejected`);
const { safeNext } = await import("../lib/safe-next.ts");
for (const n of ["//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com", ""]) assert.equal(safeNext(n), "/portal", `redirect ${JSON.stringify(n)} must be refused`);
assert.equal(safeNext("/pricing/checkout?plan=a"), "/pricing/checkout?plan=a");
console.log("security checks passed");
