"use client";
import { useEffect } from "react";

const A4 = 1123; // A4 height in px at 96 dpi
const W = 794; // A4 width

/**
 * Keeps the sheet on one A4 page when printed / saved as PDF (scales a long quote down instead of splitting it),
 * and with `auto` opens the print dialog once, for "Download PDF" links.
 */
export default function AutoPrint({ auto }: { auto?: boolean }) {
  useEffect(() => {
    const sheet = () => document.querySelector<HTMLElement>(".doc-sheet");
    // Shrink to one page but keep the full A4 width: widen the sheet by 1/z first (the table reflows and gets
    // shorter), then zoom by z, so after zooming it is exactly 794 px wide and at least one page tall.
    const fit = () => {
      const s = sheet();
      if (!s) return;
      let z = 1;
      for (let i = 0; i < 4; i++) {
        s.style.setProperty("width", `${W / z}px`, "important");
        s.style.setProperty("min-height", `${A4 / z}px`, "important");
        const next = Math.min(1, A4 / s.scrollHeight);
        if (Math.abs(next - z) < 0.005) break;
        z = next;
      }
      s.style.setProperty("width", `${W / z}px`, "important");
      s.style.setProperty("min-height", `${A4 / z}px`, "important");
      s.style.zoom = String(z);
    };
    const reset = () => {
      const s = sheet();
      ["zoom", "width", "min-height"].forEach((k) => s?.style.removeProperty(k));
    };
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
