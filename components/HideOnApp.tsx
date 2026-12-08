"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** The site header and footer step aside inside the client portal and the admin panel, which have their own frame. */
export default function HideOnApp({ children }: { children: ReactNode }) {
  return /^\/(portal|admin)(\/|$)/.test(usePathname()) ? null : children;
}
