import { CalendarCheck, KeyRound, MousePointerClick, Users } from "lucide-react";

// What working with the studio is like, as stated across the site (FAQ, process, footer).
const CARDS = [
  { icon: Users, title: "One team, end to end", text: "The same people design, build and automate, from the first call to the last release." },
  { icon: CalendarCheck, title: "A fixed, dated plan", text: "Scope, price and success metrics are agreed before any build starts." },
  { icon: MousePointerClick, title: "Weekly releases", text: "Progress ships to a staging link you can click through every week." },
  { icon: KeyRound, title: "You own everything", text: "Code, design files and accounts transfer to you on final payment." },
];

/** Light "why us": a heading and a muted paragraph, then four tall cards (icon top-left, title bottom-left). */
export default function WhyUs() {
  return (
    <section data-theme="light" aria-labelledby="why-h" className="py-section">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
          <h2 id="why-h" data-split="scroll" className="max-w-[16ch] text-[clamp(36px,5vw,72px)] font-semibold leading-[1] tracking-[-0.04em] lg:col-span-8">
            We craft solutions designed for the way you work
          </h2>
          <p data-reveal className="max-w-[40ch] text-[18px] text-muted lg:col-span-4 lg:self-end">
            No hand-offs between agencies. One partner for the whole system, and every decision explained.
          </p>
        </div>
        <ul data-stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex min-h-[320px] flex-col justify-between rounded-[var(--r-lg)] bg-surface p-7">
              <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-raised">
                <Icon size={22} />
              </span>
              <span>
                <span className="block text-[22px] font-semibold leading-tight tracking-[-0.02em]">{title}</span>
                <span className="mt-2 block text-[15px] text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
