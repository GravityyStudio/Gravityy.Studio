import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import { socialIcon } from "@/components/ui/BrandIcons";
import { getContent } from "@/lib/content";
import type { Member } from "./Team";

const isProfile = (href: string) => /^https?:\/\//.test(href) && !/^https?:\/\/(www\.)?[a-z]+\.com\/?$/i.test(href);

/**
 * Founder intro: "Hello, I'm <name>" with the name typed in, the role and how we work, the two actions and the social
 * icons; beside it the founder's ID badge hanging from a lanyard, swinging gently. Then the tools we use, scrolling.
 * The founder is the first team member whose role mentions "founder"; without one the section is left out.
 */
export default async function FounderIntro() {
  const { team, site, stack } = await getContent();
  const f = (team as Member[]).find((m) => m.name && /founder/i.test(m.role));
  if (!f) return null;
  const social = (site.social ?? []).filter((s) => s.label && isProfile(s.href));
  const tools = (stack as { items: string[] }[]).flatMap((g) => g.items);
  return (
    <section id="founder" data-theme="light" aria-labelledby="founder-h" className="overflow-hidden py-section">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <h2 id="founder-h" className="text-[clamp(40px,5.6vw,80px)] font-semibold leading-[1] tracking-[-0.045em]">
            Hello,
            <br />
            I&rsquo;m{" "}
            <span data-split="chars" className="type-caret rounded-md bg-[rgb(var(--brand-green)/0.18)] px-1 text-[rgb(var(--fg))]">
              {f.name}
            </span>
          </h2>
          <p data-reveal className="mt-6 text-[clamp(20px,2vw,26px)] tracking-[-0.02em]">
            {f.role} at Gravityy Studio
          </p>
          <p data-reveal className="mt-4 max-w-[52ch] text-[17px] leading-[1.5] text-muted">
            We design, build and automate websites, apps and the systems behind them. You deal with the same people from the first call to launch day.
          </p>
          <div data-reveal className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/contact#project" className="btn btn-primary">
              Start a Project
            </Link>
            <Link href="/team" className="arrow-link inline-flex min-h-[44px] items-center px-2 text-[15px] font-medium">
              More about us{" "}
              <span aria-hidden="true" className="arrow ml-1">
                →
              </span>
            </Link>
          </div>
          {social.length > 0 && (
            <ul aria-label="Social media" className="mt-8 flex gap-2">
              {social.map((s) => {
                const Icon = socialIcon(s.label);
                return (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (opens in a new tab)`}
                      className="grid h-11 w-11 place-items-center rounded-full border border-line hover:bg-[rgb(var(--brand-green))] hover:text-[rgb(var(--ink))]"
                    >
                      <Icon size={18} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* the badge: a strap from the top, a clip, and the card, swinging from the clip */}
        <div aria-hidden="true" className="relative mx-auto h-[clamp(420px,42vw,560px)] w-[clamp(220px,22vw,300px)] lg:col-span-4 lg:col-start-9">
          <div className="badge-swing absolute inset-x-0 top-0 bottom-0 origin-top lg:-top-[200px]">
            <span className="absolute left-1/2 top-0 h-[80px] w-7 -translate-x-1/2 lg:h-[260px] bg-[rgb(var(--ink))] [background-image:repeating-linear-gradient(0deg,transparent_0_14px,rgb(255_255_255/0.08)_14px_16px)]" />
            <span className="absolute left-1/2 top-[70px] h-8 w-10 lg:top-[250px] -translate-x-1/2 rounded-md bg-[#c9c9c9]" />
            <div className="absolute inset-x-0 bottom-0 top-[95px] overflow-hidden lg:top-[275px] rounded-[22px] bg-[rgb(var(--ink))] shadow-[0_30px_60px_rgb(0_0_0/0.25)]">
              {f.photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- CMS portrait URL
                <img src={f.photo} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col justify-between bg-[radial-gradient(120%_80%_at_80%_10%,rgb(var(--brand-green)/0.55),transparent_60%)] p-6 text-white">
                  <LogoIcon className="h-12 w-auto" />
                  <div>
                    <p className="text-[24px] font-semibold leading-tight tracking-[-0.02em]">{f.name}</p>
                    <p className="text-[14px] text-white/70">{f.role}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-x mt-20">
        <p className="eyebrow">Tools we use</p>
      </div>
      <div className="marquee mt-6 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <ul className="marquee-track flex w-max gap-3">
          {[...tools, ...tools].map((t, i) => (
            <li key={i} aria-hidden={i >= tools.length || undefined} className="rounded-2xl border border-line bg-surface px-5 py-3 font-mono text-[14px]">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
