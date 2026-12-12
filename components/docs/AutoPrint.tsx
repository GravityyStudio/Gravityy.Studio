"use client";
import { useEffect } from "react";

const A4 = 1123; // px at 96 dpi

/**
 * Keeps the sheet on one A4 page when printed / saved as PDF (scales a long quote down instead of splitting it),
 * and with `auto` opens the print dialog once, for "Download PDF" links.
 */
export default function AutoPrint({ auto }: { auto?: boolean }) {
  useEffect(() => {
    const sheet = () => document.querySelector<HTMLElement>(".doc-sheet");
    const fit = () => {
      const s = sheet();
      if (s) s.style.zoom = String(Math.min(1, A4 / s.scrollHeight));
    };
    const reset = () => sheet()?.style.removeProperty("zoom");
    addEventListener("beforeprint", fit);
    addEventListener("afterprint", reset);
    const t = auto ? setTimeout(() => window.print(), 400) : undefined;
    return () => {
      clearTimeout(t);
      removeEventListener("beforeprint", fit);
      removeEventListener("afterprint", reset);
    };
  }, [auto]);
  return null;
}
