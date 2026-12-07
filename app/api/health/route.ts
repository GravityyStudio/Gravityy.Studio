import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

// Never cached: reflects the running deployment's configuration.
export const dynamic = "force-dynamic";

const opts = { auth: { persistSession: false } };

/**
 * Public deployment self-check: which Supabase project, and whether the anon and service keys reach it.
 * Nothing else about the configuration is reported; error details go to the server log.
 */
export async function GET() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const out: Record<string, unknown> = {
    projectRef: SUPABASE_URL.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1] ?? null, // already visible in the browser bundle
  };
  const check = (name: string, error: { message: string } | null) => {
    if (error) console.error(`[health] ${name}: ${error.message}`);
    out[name] = { ok: !error };
  };

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    check("public", (await createClient(SUPABASE_URL, SUPABASE_ANON_KEY, opts).rpc("cms_published_all")).error);
  }
  if (SUPABASE_URL && serviceKey) {
    check("service", (await createClient(SUPABASE_URL, serviceKey, opts).from("leads").select("id", { head: true, count: "exact" })).error);
  }
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}
