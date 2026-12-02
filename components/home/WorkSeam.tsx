"use client";
import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { useContent } from "@/components/ContentProvider";
import { fullFor, posterFor, type Case } from "@/lib/casePosters";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";

const SIZES = "50vw";

/**
 * Selected work, one screen per project: two halves of the project side by side (its first screen and a view further
 * down the page) with the name set on the seam. As a project crosses the screen the left half and the left half of
 * the name travel up while the right halves travel down, so the name tears at the seam and lines up when the project
 * is centred. Transform only; under reduced motion the halves stay aligned.
 */
export default function WorkSeam({ limit = 5 }: { limit?: number }) {
  const root = useRef<HTMLElement>(null);
  const cases = (useContent().cases as Case[]).slice(0, limit);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-seam]", root.current).forEach((el) => {
          const st = { trigger: el, start: "top bottom", end: "bottom top", scrub: true };
          const q = gsap.utils.selector(el);
          gsap.fromTo(q("[data-up]"), { yPercent: 9 }, { yPercent: -9, ease: "none", scrollTrigger: st });
          gsap.fromTo(q("[data-down]"), { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: st });
          gsap.fromTo(q("[data-title-up]"), { y: "14svh" }, { y: "-14svh", ease: "none", scrollTrigger: st });
          gsap.fromTo(q("[data-title-down]"), { y: "-14svh" }, { y: "14svh", ease: "none", scrollTrigger: st });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" aria-labelledby="work-h" className="relative">
      <h2 id="work-h" className="container-x pb-10 pt-[clamp(96px,10vw,160px)] text-[clamp(28px,2.6vw,40px)] font-semibold leading-tight tracking-[-0.02em]">
        Selected work
      </h2>
      {cases.map((c, i) => {
        const name = c.title.split(":")[0];
        const full = fullFor(c.slug);
        const live = c.url && !c.url.includes("gravityystudio.com");
        return (
          <article key={c.slug} data-seam aria-labelledby={`seam-${c.slug}`} className="relative grid h-[100svh] min-h-[560px] grid-cols-2 overflow-hidden">
            <div className="relative overflow-hidden">
              <div data-up className="absolute -inset-y-[12%] inset-x-0">
                <Image src={posterFor(c.slug)} alt={c.alt} fill sizes={SIZES} quality={60} priority={i === 0} className="object-cover object-left-top brightness-[0.42]" />
              </div>
            </div>
            <div className="relative overflow-hidden">
              <div data-down className="absolute -inset-y-[12%] inset-x-0">
                <Image
                  src={full ?? posterFor(c.slug)}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes={SIZES}
                  quality={60}
                  className={`object-cover brightness-[0.42] ${full ? "object-[50%_55%]" : "scale-125 object-right"}`}
                />
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <h3 id={`seam-${c.slug}`} className="relative text-[clamp(40px,11vw,168px)] font-semibold uppercase leading-[0.82] tracking-[-0.045em]">
                {/* the name set twice, each copy clipped to its own half, so the halves can travel apart */}
                <span data-title-up className="block [clip-path:inset(-20%_50%_-20%_-20%)]">
                  {name}
                </span>
                <span data-title-down aria-hidden="true" className="absolute inset-0 block [clip-path:inset(-20%_-20%_-20%_50%)]">
                  {name}
                </span>
              </h3>
              <p className="mt-6 text-[16px] text-fg">{c.sector}</p>
              <div className="pointer-events-auto mt-3 flex items-center gap-6">
                <Link href={`/work/${c.slug}`} className="inline-flex min-h-[44px] items-center gap-1.5 text-[16px] font-semibold underline decoration-fg/40 underline-offset-[6px] hover:decoration-fg">
                  Case study <span aria-hidden="true">→</span>
                  <span className="sr-only">: {name}</span>
                </Link>
                {live && (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1 text-[16px] text-fg hover:text-accent">
                    Live site <ArrowUpRight size={16} aria-hidden="true" />
                    <span className="sr-only"> of {name} (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
      <div className="container-x flex justify-end pt-8">
        <Link href="/work" className="inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold underline decoration-fg/40 underline-offset-[6px] hover:decoration-fg">
          All projects <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
