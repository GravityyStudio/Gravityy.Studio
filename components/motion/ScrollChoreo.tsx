"use client";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { MOTION_OK, REDUCED_QUERY } from "@/lib/motion";
import { onNear } from "@/lib/onNear";

/**
 * Page-wide scroll choreography, re-run on every route:
 * - [data-reveal] headings rise line by line from behind their own baseline (masked lines, strong ease-out).
 * - [data-panel] elements rise 24px with a fade, staggered when several enter together.
 * Opacity and transform only. Under reduced motion panels only fade (no movement or splitting).
 * Headlines are split only as they near the viewport, so far-off sections cost nothing at load.
 */
export default function ScrollChoreo() {
  const path = usePathname();

  useGSAP(
    (_, contextSafe) => {
      const stops: (() => void)[] = [];
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const reveal = contextSafe!((el: HTMLElement) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 105,
                duration: 0.9,
                ease: "expo.out",
                stagger: 0.11,
                scrollTrigger: { trigger: el, start: "top 92%", once: true },
              }),
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => stops.push(onNear(el, () => reveal(el))));

        ScrollTrigger.batch("[data-panel]", {
          start: "top 95%",
          once: true,
          onEnter: (els) => gsap.from(els, { y: 24, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.075, clearProps: "transform,opacity" }),
        });
      });
      // Reduced motion: keep a plain fade for panels, nothing else.
      mm.add(REDUCED_QUERY, () => {
        gsap.utils
          .toArray<HTMLElement>("[data-panel]")
          .forEach((el) => gsap.from(el, { opacity: 0, duration: 0.4, clearProps: "opacity", scrollTrigger: { trigger: el, start: "top 92%", once: true } }));
      });
      return () => {
        stops.forEach((stop) => stop());
        mm.revert();
      };
    },
    { dependencies: [path], revertOnUpdate: true },
  );

  return null;
}
