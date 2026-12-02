import Image from "next/image";
import { getContent } from "@/lib/content";
import { posterFor, type Case } from "@/lib/casePosters";

// Run-in phrases for the four stages; each joins two of the eight process steps (CMS → Process).
const STAGES = ["To begin,", "Then,", "Before launch,", "From then on,"];
// "Workshops…" → "workshops…", but "QA…" stays "QA…"
const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/**
 * How a project runs, as one reading column: four paragraphs, each opening with a run-in phrase, each followed by a
 * picture of shipped work at the column's width. The space to the left stays empty on desktop.
 */
export default async function ProcessColumn() {
  const { process: steps, cases } = await getContent();
  const work = cases as Case[];
  const stages = STAGES.map((lead, i) => ({ lead, text: [steps[i * 2], steps[i * 2 + 1]].filter(Boolean).map((s) => lower(s.desc)), pic: work[i % work.length] }));

  return (
    <section id="process" aria-labelledby="process-h" className="py-[clamp(96px,10vw,160px)]">
      <div className="container-x grid lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-6 lg:col-start-4 xl:col-span-5 xl:col-start-4">
          <h2 id="process-h" data-reveal className="text-[clamp(28px,2.6vw,40px)] font-semibold leading-tight tracking-[-0.02em]">
            How a project runs
          </h2>
          <div className="mt-12 flex flex-col gap-[72px]">
            {stages.map((s) => (
              <div key={s.lead} data-panel className="flex flex-col gap-5">
                <p className="text-[18px] leading-[1.6] text-muted">
                  <strong className="font-semibold text-fg">{s.lead}</strong> {s.text.join(" Then ")}
                </p>
                {s.pic && (
                  <div className="relative aspect-video overflow-hidden bg-raised">
                    <Image src={posterFor(s.pic.slug)} alt={s.pic.alt} fill sizes="(min-width:1280px) 520px, (min-width:1024px) 50vw, 100vw" quality={55} className="object-cover object-top" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
