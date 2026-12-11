import { requireAdmin } from "@/lib/auth";
import { calConfigured, listBookings, type CalBooking } from "@/lib/cal";
import { approveBooking, rejectBooking } from "./actions";

export const metadata = { title: "Bookings" };

const when = (b: CalBooking) =>
  new Date(b.start).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }) + " IST";

const answer = (v: unknown) =>
  Array.isArray(v) ? v.join(", ") : typeof v === "string" ? v : v && typeof v === "object" && "value" in v ? String((v as { value: unknown }).value) : "";

// Booking-form answers worth showing (purpose, notes, phone…), without the ones already in the card header.
const answers = (b: CalBooking) =>
  Object.entries(b.bookingFieldsResponses ?? {})
    .filter(([k]) => !["name", "email", "displayEmail", "guests", "location", "rescheduleReason"].includes(k))
    .map(([k, v]) => [k, answer(v)] as const)
    .filter(([, v]) => v);

function Card({ b, pending }: { b: CalBooking; pending?: boolean }) {
  const who = b.attendees[0];
  return (
    <li className="rounded-[20px] border border-[rgb(var(--line-strong))] p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[17px] font-semibold tracking-[-0.01em]">{who?.name || "Unknown"}</p>
        <p className="text-sm text-muted">{when(b)}</p>
      </div>
      {who?.email && (
        <a href={`mailto:${who.email}`} className="text-sm underline underline-offset-4">
          {who.email}
        </a>
      )}
      <p className="mt-2 text-sm">{b.title}</p>
      {answers(b).length > 0 && (
        <dl className="mt-3 grid gap-1 text-sm">
          {answers(b).map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt className="text-muted">{k}:</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {!pending && b.location?.startsWith("https://") && (
        <a href={b.location} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium underline underline-offset-4">
          Join meeting ↗
        </a>
      )}
      {pending && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <form action={approveBooking}>
            <input type="hidden" name="uid" value={b.uid} />
            <button className="btn btn-primary">Approve</button>
          </form>
          <form action={rejectBooking} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="uid" value={b.uid} />
            <label className="sr-only" htmlFor={`reason-${b.uid}`}>
              Reason for rejecting (optional)
            </label>
            <input
              id={`reason-${b.uid}`}
              name="reason"
              maxLength={300}
              placeholder="Reason (optional)"
              className="min-h-[44px] rounded-full border border-[rgb(var(--line-strong))] bg-transparent px-4 text-sm"
            />
            <button className="btn btn-ghost">Reject</button>
          </form>
        </div>
      )}
    </li>
  );
}

function Section({ title, items, pending, empty }: { title: string; items: CalBooking[]; pending?: boolean; empty: string }) {
  return (
    <section className="mt-8">
      <h3 className="text-lg font-medium">
        {title} <span className="text-muted">({items.length})</span>
      </h3>
      {items.length ? (
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {items.map((b) => (
            <Card key={b.uid} b={b} pending={pending} />
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">{empty}</p>
      )}
    </section>
  );
}

/** Calls booked through Cal.com (gravityystudio.com/book): approve or reject requests; Cal.com sends the emails and the Meet invite. */
export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  await requireAdmin();
  const { done, error } = await searchParams;

  const pending: CalBooking[] = [];
  const upcoming: CalBooking[] = [];
  let loadError = "";
  if (calConfigured()) {
    try {
      // Cal.com lists a request awaiting approval under "upcoming" as well as (or instead of) "unconfirmed", so merge
      // both and sort each booking by its own status rather than by the list it came from.
      const [unconfirmed, next] = await Promise.all([listBookings("unconfirmed"), listBookings("upcoming")]);
      const count = (l: CalBooking[]) => l.map((b) => b.status).join(",") || "none";
      console.info(`[bookings] cal.com unconfirmed=[${count(unconfirmed)}] upcoming=[${count(next)}]`);
      const all = new Map([...unconfirmed, ...next].map((b) => [b.uid, b]));
      for (const b of all.values()) {
        if (b.status === "accepted") upcoming.push(b);
        else if (b.status === "pending" || b.status === "awaiting_host") pending.push(b);
      }
      const byStart = (a: CalBooking, b: CalBooking) => a.start.localeCompare(b.start);
      pending.sort(byStart);
      upcoming.sort(byStart);
    } catch (e) {
      loadError = e instanceof Error ? e.message : "Cal.com did not respond";
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-medium tracking-[-0.03em]">Bookings</h2>
      <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-muted">
        Calls booked on the site. Approve or reject requests here; Cal.com emails the visitor and, once approved, adds the call to your calendar with a Google
        Meet link.
      </p>
      {done && (
        <p role="status" className="mt-5 text-sm font-medium">
          Booking {done === "approved" ? "approved" : "rejected"}. Cal.com has emailed the visitor.
        </p>
      )}
      {(error || loadError) && (
        <p role="alert" className="mt-5 text-sm font-medium text-[rgb(var(--danger))]">
          {error || loadError}
        </p>
      )}
      {!calConfigured() ? (
        <p className="mt-6 text-sm">
          Not connected yet: create an API key in Cal.com (Settings → Security → API keys) and add it in Vercel as <code>CAL_API_KEY</code>, then redeploy.
        </p>
      ) : (
        !loadError && (
          <>
            <Section title="Waiting for approval" items={pending} pending empty="No requests waiting." />
            <Section title="Upcoming calls" items={upcoming} empty="No upcoming calls." />
          </>
        )
      )}
    </div>
  );
}
