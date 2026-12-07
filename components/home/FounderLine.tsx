"use client";
import { useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReduced } from "@/lib/motion";

/**
 * The process line carried on into the founder section: from the top centre (where the process line leaves off) it
 * swoops down to the badge's ring and runs off the right edge, so the badge hangs on it. Drawn with the scroll.
 */
export default function FounderLine() {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const svg = ref.current!;
    const sec = svg.parentElement!;
    const ring = sec.querySelector<HTMLElement>("[data-ring]")!;
    const path = svg.querySelector("path")!;

    let ry = 0;
    const build = () => {
      const s = sec.getBoundingClientRect();
      const r = ring.getBoundingClientRect();
      const w = s.width;
      const x0 = w / 2;
      const rx = r.left + r.width / 2 - s.left;
      ry = r.top + r.height / 2 - s.top;
      svg.setAttribute("viewBox", `0 0 ${w} ${s.height}`);
      // down from the top, curving to arrive level at the ring, then straight on past the right edge
      const lead = Math.max(w * 0.22, rx - x0);
      path.setAttribute("d", `M${x0},0 C${x0},${ry * 0.75} ${rx - lead},${ry} ${rx},${ry} L${w + 20},${ry}`);
      return path.getTotalLength();
    };

    let len = build();
    if (prefersReduced()) return;
    const draw = (p: number) => (path.style.strokeDashoffset = String(len * (1 - p)));
    path.style.strokeDasharray = String(len);
    const st = ScrollTrigger.create({ trigger: sec, start: "top 90%", end: () => `top+=${ry} 55%`, scrub: 0.6, onUpdate: (self) => draw(self.progress) });
    draw(0);
    const ro = new ResizeObserver(() => {
      len = build();
      path.style.strokeDasharray = String(len);
      draw(st.progress);
    });
    ro.observe(sec);
    return () => ro.disconnect();
  });

  return (
    <svg ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <path fill="none" stroke="rgb(var(--brand-green))" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
