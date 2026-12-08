import type { ReactNode } from "react";
import DashFrame from "@/components/dash/DashFrame";
import { requireAdmin } from "@/lib/auth";

// Per-user (session cookies + RLS): never prerender or cache.
export const dynamic = "force-dynamic";

export const metadata = { title: { default: "Admin", template: "%s · Admin — Gravityy Studio" }, robots: { index: false, follow: false } };

/** RBAC gate for every /admin route (role from public.profiles); RLS enforces the same rule on every write. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireAdmin();
  return (
    <DashFrame kind="admin" name={profile.full_name?.split(" ")[0] ?? ""} email={profile.email} role={profile.role}>
      {children}
    </DashFrame>
  );
}
