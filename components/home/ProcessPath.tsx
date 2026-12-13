"use client";
import { useRef } from "react";
import { BarChart3, ClipboardList, Code2, Lightbulb, PenTool, Rocket, TrendingUp, Workflow, type LucideIcon, ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReduced } from "@/lib/motion";
import { useContent } from "../ContentProvider";

const ICONS: Record<string, LucideIcon> = {
  search: Lightbulb,
  edit_note: ClipboardList,
  draw: PenTool,
  code: Code2,
  settings_suggest: Workflow,
  rocket_launch: Rocket,
  query_stats: BarChart3,
};

/**
 * Process (deep green): the heading, then the steps zig-zag down the section, joined by one neon line that draws
 * itself as you scroll, its glowing head leading the way; each step lights up as the line reaches it. The path is
 * built from the steps' measured positions (so it never stretches), and redrawn on resize. Without motion, the whole
 * line and every step are shown.
 */
export default function ProcessPath({ link = true }: { link?: boolean }) {
  const { process } = useContent();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const box = el.querySelector<HTMLElement>("[data-path-box]")!;
      const svg = box.querySelector<SVGSVGElement>(":scope > svg")!;
      const path = svg.querySelector<SVGPathElement>("path")!;
      const head = svg.querySelector<SVGCircleElement>("circle")!;
      const steps = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
      let marks: number[] = [];

      const build = () => {
        const b = box.getBoundingClientRect();
        svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
        const pts = steps.map((s) => {
          const r = s.querySelector("[data-dot]")!.getBoundingClientRect();
          return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top };
        });
        // start above the first step, swing through every step, run on down
        // ...to the bottom of the section, where the founder section picks the line up
        const end = root.current!.getBoundingClientRect().bottom - b.top;
        const all = [{ x: b.width * 0.5, y: 0 }, ...pts, { x: b.width * 0.5, y: end }];
        // Each step is a segment end, so its spot on the line is the length of the path drawn up to it: one
        // getTotalLength per step (walking the whole path point by point cost ~1.5s of main thread on mobile).
        let d = `M${all[0].x},${all[0].y}`;
        const upTo: number[] = [];
        for (let i = 1; i < all.length; i++) {
          const p = all[i - 1];
          const q = all[i];
          const dy = (q.y - p.y) * 0.55;
          d += ` C${p.x},${p.y + dy} ${q.x},${q.y - dy} ${q.x},${q.y}`;
          if (i <= pts.length) {
            path.setAttribute("d", d);
            upTo.push(path.getTotalLength());
          }
        }
        path.setAttribute("d", d);
        const len = path.getTotalLength();
        marks = upTo.map((l) => l / len);
        return len;
      };

      let len = build();
      if (prefersReduced()) {
        head.style.display = "none";
        return;
      }
      const draw = (p: number) => {
        path.style.strokeDashoffset = String(len * (1 - p));
        const at = path.getPointAtLength(len * p);
        head.setAttribute("cx", String(at.x));
        head.setAttribute("cy", String(at.y));
        steps.forEach((s, i) => s.classList.toggle("is-lit", p >= marks[i] - 0.01));
      };
      path.style.strokeDasharray = String(len);
      const st = ScrollTrigger.create({ trigger: box, start: "top 70%", end: "bottom 60%", scrub: 0.6, onUpdate: (self) => draw(self.progress) });
      draw(0);
      const ro = new ResizeObserver(() => {
        len = build();
        path.style.strokeDasharray = String(len);
        draw(st.progress);
      });
      ro.observe(box);
      return () => ro.disconnect();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" data-theme="dark" aria-labelledby="process-h" className="process-bg relative overflow-hidden py-section">
      <div className="container-x">
        <p className="eyebrow text-[rgb(var(--accent))]">Process</p>
        <h2 id="process-h" className="mt-4 max-w-[14ch] text-[clamp(36px,5vw,72px)] font-semibold leading-[1] tracking-[-0.04em]">
          Eight steps, each with a deliverable.
        </h2>
        <p className="mt-5 max-w-[40ch] text-[17px] text-white/70">A clear process with defined deliverables at every stage.</p>
        {link && (
          <Link href="/process" className="arrow-link mt-5 inline-flex min-h-[44px] items-center text-[15px] font-medium text-[rgb(var(--accent))]">
            See how we work{" "}
            <span aria-hidden="true" className="arrow ml-1">
              <ArrowRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
            </span>
          </Link>
        )}

        <div data-path-box className="relative mt-10">
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
            <path fill="none" stroke="rgb(var(--brand-green))" strokeWidth="5" strokeLinecap="round" />
            <circle r="9" fill="rgb(var(--brand-green))" className="drop-shadow-[0_0_10px_rgb(178_249_17/0.9)]" />
          </svg>
          <ol className="relative flex flex-col gap-[clamp(56px,9vw,120px)] py-[clamp(48px,8vw,96px)]">
            {process.map((s, i) => {
              const Icon = ICONS[s.icon] ?? TrendingUp;
              const right = i % 2 === 0;
              return (
                <li
                  key={s.name}
                  data-step
                  className={`process-step flex w-full items-center gap-4 sm:w-1/2 ${right ? "self-end sm:pl-[28%]" : "flex-row-reverse self-start text-right sm:pr-[28%]"} max-sm:w-[82%]`}
                >
                  <span
                    data-dot
                    className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-[rgb(var(--brand-green))] bg-[#0b3320] text-[rgb(var(--brand-green))]"
                  >
                    <Icon size={26} aria-hidden="true" />
                  </span>
                  <span className="flex flex-col">
                    <span className="font-mono text-[12px] text-[rgb(var(--brand-green))]">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[clamp(20px,2vw,26px)] font-semibold tracking-[-0.02em]">{s.name}</span>
                    <span className="max-w-[30ch] text-[15px] text-white/70">{s.desc}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
