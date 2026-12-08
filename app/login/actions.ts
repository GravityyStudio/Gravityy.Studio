"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { safeNext } from "@/lib/safe-next";
import { allow, clientIp, hashKey } from "@/lib/rate-limit";
import { SITE } from "@/lib/seo";
import { SOCIAL, enabledSocial, type SocialId } from "@/lib/auth-providers";

export type AuthState = { error?: string; message?: string };

const creds = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(128, "Use 128 characters or fewer."), // capped before it reaches the hasher
  full_name: z.string().trim().max(120).optional(),
  next: z.string().optional(),
});

/** Supabase Auth (email + password; social sign-in below). Session lands in httpOnly JWT cookies via @supabase/ssr. */
export async function authenticate(mode: "signin" | "signup", _: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseConfigured) return { error: "Sign-in isn't configured yet (Supabase keys missing)." };
  const parsed = creds.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { email, password, full_name, next } = parsed.data;
  // Slows password guessing and sign-up spam: 20 attempts per address and 10 per email in 10 minutes.
  const ip = clientIp({ headers: await headers() });
  if ((ip && !(await allow(`auth:ip:${hashKey(ip)}`, 20, 600))) || !(await allow(`auth:email:${hashKey(email.toLowerCase())}`, 10, 600))) {
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }
  const supabase = await createSupabaseServer();

  if (mode === "signin") {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    // One answer for every credential failure, so the form never reveals whether an account exists.
    if (error) return { error: error.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "Wrong email or password." };
  } else {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: full_name ?? "" }, emailRedirectTo: `${SITE}/auth/callback?next=${encodeURIComponent(safeNext(next))}` },
    });
    // An address that is already registered gets the same answer as a new one (no account enumeration).
    if (error && !/already registered|already exists/i.test(error.message)) return { error: error.status === 422 ? error.message : "Couldn't create the account. Try again." };
    // Email confirmation enabled in Supabase → no session yet.
    if (error || !data.session) return { message: `Check ${email} to confirm your account, then sign in.` };
  }
  redirect(safeNext(next));
}

export async function signOut() {
  if (supabaseConfigured) await (await createSupabaseServer()).auth.signOut();
  redirect("/login");
}

const social = z.object({ provider: z.enum(SOCIAL.map((p) => p.id) as [SocialId, ...SocialId[]]), next: z.string().optional() });

/** Social sign-in (PKCE): Supabase returns the provider's consent URL; /auth/callback exchanges the code for a session. */
export async function oauthSignIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseConfigured) return { error: "Sign-in isn't configured yet (Supabase keys missing)." };
  const parsed = social.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Unknown sign-in option." };
  const { provider, next } = parsed.data;
  if (!(await enabledSocial()).includes(provider)) return { error: "That sign-in option isn't available right now." };
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${SITE}/auth/callback?next=${encodeURIComponent(safeNext(next))}` },
  });
  if (error || !data.url) return { error: error?.message ?? "Couldn't reach the sign-in provider. Try again." };
  redirect(data.url);
}
