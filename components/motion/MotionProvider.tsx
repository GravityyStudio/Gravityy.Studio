"use client";
import { useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@/lib/gsap";
import { initMotion } from "@/lib/motion";

/**
 * Runs the motion recipes (lib/motion) over the page. Re-keyed by the route, so every navigation builds fresh triggers
 * for the new page and useGSAP reverts the old ones. SplitType only ever runs here, after hydration.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <MotionScope key={path}>
      {children}
    </MotionScope>
  );
}

function MotionScope({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => (scope.current ? initMotion(scope.current) : undefined), { scope });
  return <div ref={scope}>{children}</div>;
}
