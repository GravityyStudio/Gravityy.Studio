import { NextResponse } from "next/server";
import { verifyCalSignature } from "@/lib/webhook-verify";
import { captureLead } from "@/lib/crm/intake";
import { sendEmail } from "@/lib/email";

type Answer = string | { value?: unknown } | undefined;
type Booking = {
  title?: string;
  startTime?: string;
  attendees?: { name?: string; email?: string; timeZone?: string }[];
  responses?: Record<string, Answer>;
  metadata?: { videoCallUrl?: string };
};

const text = (a: Answer) => {
  const v = a && typeof a === "object" ? a.value : a;
  return Array.isArray(v) ? v.join(", ") : typeof v === "string" ? v.trim() : "";
};

// Cal.com → signature-verified webhook → lead in the CRM (Postgres) → alert email to the studio.
export async function POST(req: Request) {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) {
    console.warn("[cal] rejected: CAL_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Cal.com webhooks not configured" }, { status: 503 });
  }

  const raw = await req.text(); // raw body: required for the signature
  const sig = req.headers.get("x-cal-signature-256");
  if (!verifyCalSignature(raw, sig, secret)) {
    console.warn(`[cal] rejected: ${sig ? "signature does not match CAL_WEBHOOK_SECRET" : "no X-Cal-Signature-256 header"}`);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const { triggerEvent, payload: b = {} } = JSON.parse(raw) as { triggerEvent?: string; payload?: Booking };
  console.info(`[cal] received ${triggerEvent ?? "no triggerEvent"}`);
  if (triggerEvent !== "BOOKING_CREATED") return NextResponse.json({ received: true, result: "ignored" });

  const who = b.attendees?.[0] ?? {};
  const email = (who.email ?? text(b.responses?.email)).toLowerCase();
  if (!email) {
    console.warn("[cal] skipped: booking has no attendee email");
    return NextResponse.json({ received: true, result: "no attendee email" });
  }
  const name = who.name ?? text(b.responses?.name);

  // Every booking question except the ones already captured, e.g. "purpose: New website".
  const answers = Object.entries(b.responses ?? {})
    .filter(([k]) => !["name", "email", "guests", "location", "rescheduleReason"].includes(k))
    .map(([k, v]) => [k, text(v)] as const)
    .filter(([, v]) => v);
  const when = b.startTime ? new Date(b.startTime).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST" : "";
  const message = [
    `Booked a call: ${b.title ?? "Discovery call"}`,
    when && `When: ${when}`,
    ...answers.map(([k, v]) => `${k}: ${v}`),
    b.metadata?.videoCallUrl && `Meet: ${b.metadata.videoCallUrl}`,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 5000);

  // ponytail: a Cal.com retry after a slow 200 would add a second lead; dedupe on booking uid if that ever shows up.
  try {
    await captureLead({ source: "contact", name, email, message }, { ip: null, userAgent: "cal.com webhook" });
  } catch (e) {
    console.error("[cal] lead not recorded:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Lead not recorded" }, { status: 500 }); // Cal.com retries
  }
  try {
    await sendEmail("New call booked", { name, email, details: message });
  } catch (e) {
    console.error("[cal] alert email failed:", e instanceof Error ? e.message : e);
  }
  console.info("[cal] lead created");
  return NextResponse.json({ received: true, result: "lead created" });
}
