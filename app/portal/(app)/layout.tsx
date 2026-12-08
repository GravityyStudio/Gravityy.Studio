import type { ReactNode } from "react";
import DashFrame from "@/components/dash/DashFrame";
import { requireUser } from "@/lib/auth";

// Per-user (session cookies + RLS): never prerender or cache.
export const dynamic = "force-dynamic";

export const metadata = { title: { default: "Portal", template: "%s · Portal — Gravityy Studio" }, robots: { index: false, follow: false } };

/** Every client-portal section (the printable invoice page sits outside this group, without the shell). */
export default async function PortalLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireUser("/portal");
  return (
    <DashFrame kind="portal" name={profile.full_name?.split(" ")[0] ?? ""} email={profile.email} role={profile.role}>
      {children}
    </DashFrame>
  );
}
