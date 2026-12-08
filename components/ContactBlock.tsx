import ContactSteps from "./ContactSteps";

const BENEFITS = [
  ["Clear next steps", "A dated plan and a fixed price before any build starts."],
  ["Free audit first", "Not sure where to start? Send your site and get a report by email in minutes."],
] as const;
/**
 * "Let's talk": a black section with the giant heading, the subline and two benefits, and a white card holding the
 * step-by-step enquiry (ContactSteps).
 */
export default function ContactBlock({ id = "project" }: { id?: string }) {
  return (
    <section id={id} data-theme="dark" aria-labelledby={`${id}-h`} className="py-section">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-x-8">
        <div className="flex flex-col justify-between gap-12 lg:col-span-6">
          <div>
            <h2 id={`${id}-h`} data-split="scroll" className="display-lg">
              Let&apos;s talk
            </h2>
            <p data-reveal className="mt-8 max-w-[22ch] text-[clamp(24px,2.4vw,34px)] font-medium leading-[1.15] tracking-[-0.02em]">
              Tell us about your <span className="text-muted">website, app or automation project.</span>
            </p>
          </div>
          <ul data-stagger className="grid gap-8 sm:grid-cols-2">
            {BENEFITS.map(([t, d]) => (
              <li key={t}>
                <p className="flex items-center gap-2 text-[18px] font-semibold">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                  {t}
                </p>
                <p className="mt-2 max-w-[34ch] text-[15px] text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>

        <div data-theme="light" className="rounded-[var(--r-2xl)] p-6 sm:p-10 lg:col-span-6 lg:col-start-7">
          <ContactSteps id={id} />
        </div>
      </div>
    </section>
  );
}
