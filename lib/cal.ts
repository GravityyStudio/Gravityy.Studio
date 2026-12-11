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
  const key = process.env.CAL_API_KEY;
  if (!key) throw new Error("CAL_API_KEY is not set");
  const res = await fetch(`${API}${path}`, {
    ...init,
    cache: "no-store",
    headers: { Authorization: `Bearer ${key}`, "cal-api-version": version, "Content-Type": "application/json", ...init.headers },
  });
  const body = (await res.json().catch(() => ({}))) as { data?: T; error?: { message?: string } };
  if (!res.ok) throw new Error(`Cal.com ${res.status}: ${body.error?.message ?? res.statusText}`);
  return body.data as T;
}

export const calConfigured = () => Boolean(process.env.CAL_API_KEY);

// ponytail: first 100 per status, no cursor paging; a solo studio won't have more pending or upcoming calls than that.
export const listBookings = (status: "unconfirmed" | "upcoming") => cal<CalBooking[]>(`/bookings?status=${status}&limit=100&sortStart=asc`, "2026-05-01");

export const confirmBooking = (uid: string) => cal(`/bookings/${encodeURIComponent(uid)}/confirm`, "2026-02-25", { method: "POST" });

export const declineBooking = (uid: string, reason?: string) =>
  cal(`/bookings/${encodeURIComponent(uid)}/decline`, "2026-02-25", { method: "POST", body: JSON.stringify(reason ? { reason } : {}) });
