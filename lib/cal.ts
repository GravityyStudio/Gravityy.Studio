// Cal.com API v2 (https://cal.com/docs/api-reference/v2). Server only: the key lives in CAL_API_KEY and never reaches
// the browser. Each endpoint pins its own `cal-api-version`; a wrong one silently falls back to an older version.
const API = "https://api.cal.com/v2";

export type CalBooking = {
  uid: string;
  title: string;
  status: string;
  start: string;
  end: string;
  location?: string | null;
  attendees: { name: string; email: string; timeZone?: string; phoneNumber?: string | null }[];
  bookingFieldsResponses?: Record<string, unknown>;
};

async function cal<T>(path: string, version: string, init: RequestInit = {}): Promise<T> {
  return (await calRaw<T>(path, version, init)).data as T;
}

async function calRaw<T>(path: string, version: string, init: RequestInit = {}) {
  const key = process.env.CAL_API_KEY;
  if (!key) throw new Error("CAL_API_KEY is not set");
  const res = await fetch(`${API}${path}`, {
    ...init,
    cache: "no-store",
    headers: { Authorization: `Bearer ${key}`, "cal-api-version": version, "Content-Type": "application/json", ...init.headers },
  });
  const body = (await res.json().catch(() => ({}))) as {
    data?: T;
    pagination?: { nextCursor?: string | null; hasMore?: boolean };
    error?: { message?: string };
  };
  if (!res.ok) throw new Error(`Cal.com ${res.status}: ${body.error?.message ?? res.statusText}`);
  return body;
}

export const calConfigured = () => Boolean(process.env.CAL_API_KEY);

// Every booking starting from an hour ago, all statuses. Cal.com's `status=unconfirmed` filter returned nothing while a
// request sat unconfirmed in its dashboard, so callers sort by each booking's own `status` instead.
// ponytail: stops after 5 pages (500 bookings); page further if a solo studio ever has that many ahead.
export async function listBookings(): Promise<CalBooking[]> {
  const after = new Date(Date.now() - 3600_000).toISOString();
  const out: CalBooking[] = [];
  let cursor = "";
  for (let i = 0; i < 5; i++) {
    const page = await calRaw<CalBooking[]>(`/bookings?afterStart=${after}&limit=100${cursor && `&cursor=${encodeURIComponent(cursor)}`}`, "2026-05-01");
    out.push(...(page.data ?? []));
    cursor = page.pagination?.hasMore ? (page.pagination.nextCursor ?? "") : "";
    if (!cursor) break;
  }
  return out;
}

export const confirmBooking = (uid: string) => cal(`/bookings/${encodeURIComponent(uid)}/confirm`, "2026-02-25", { method: "POST" });

export const declineBooking = (uid: string, reason?: string) =>
  cal(`/bookings/${encodeURIComponent(uid)}/decline`, "2026-02-25", { method: "POST", body: JSON.stringify(reason ? { reason } : {}) });
