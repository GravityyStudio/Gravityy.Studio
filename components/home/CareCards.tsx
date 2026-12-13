import { Check, UserRound } from "lucide-react";
import { LogoIcon } from "@/components/ui/Logo";

/**
 * Two cards: aftercare (30 days of support after every launch, as the site states) and business automation (one of
 * the services). Each has an illustration on top: status pills over a green panel with the logo, and contacts
 * funnelling into the logo and out as new leads. The illustrations are decorative.
 */
// illustrated contacts (not real people): background, skin, hair
const AVATARS = [
  { bg: "#b2f911", skin: "#c68a5e", hair: "#1d1d1d" },
  { bg: "#ffd166", skin: "#f1c27d", hair: "#5a3825" },
  { bg: "#8ecae6", skin: "#8d5524", hair: "#111111" },
  { bg: "#f4a6c0", skin: "#e0ac69", hair: "#a0522d" },
  { bg: "#cdb4db", skin: "#ffdbac", hair: "#2b2b2b" },
];

function Avatar({ bg, skin, hair, top }: { bg: string; skin: string; hair: string; top: number }) {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 rounded-full shadow ring-2 ring-white" style={{ marginTop: top }}>
      <circle cx="18" cy="18" r="18" fill={bg} />
      <path d="M5 36c1-8 6-12 13-12s12 4 13 12z" fill="#262626" />
      <circle cx="18" cy="15" r="7" fill={skin} />
      <path d="M11 14c0-5 3-8 7-8s7 3 7 8c-2-2-4-3-7-3s-5 1-7 3z" fill={hair} />
    </svg>
  );
}

export default function CareCards() {
  const pill = "flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] text-[rgb(var(--ink))] shadow-[0_6px_20px_rgb(0_0_0/0.08)]";
  return (
    <section data-theme="light" aria-label="Aftercare and automation" className="pb-section">
      <div data-stagger className="container-x grid gap-4 lg:grid-cols-2">
        <article className="flex flex-col overflow-hidden rounded-[var(--r-lg)] bg-surface">
          <div
            aria-hidden="true"
            className="relative flex h-[260px] flex-col items-center justify-center gap-3 bg-[linear-gradient(180deg,transparent_0%,rgb(var(--brand-green)/0.9)_45%,rgb(var(--brand-green)/0.9)_60%,transparent_100%)]"
          >
            <span className={`${pill} opacity-50`}>
              <Check size={14} /> Security scan · Running
            </span>
            <span className="flex items-center gap-2 text-[20px] font-semibold tracking-[0.12em] text-[rgb(var(--ink))]">
              <LogoIcon className="h-7 w-auto" /> GRAVITYY
            </span>
            <span className={pill}>
              <Check size={14} className="text-[rgb(var(--brand-green-ink))]" /> Support · Answered
            </span>
            <span className={pill}>
              <Check size={14} className="text-[rgb(var(--brand-green-ink))]" /> Hosting · Live
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-7">
            <p className="eyebrow">Aftercare</p>
            <h3 className="text-[clamp(26px,2.6vw,36px)] font-semibold leading-[1.05] tracking-[-0.03em]">We don&rsquo;t disappear after launch.</h3>
            <p className="max-w-[44ch] text-[16px] text-muted">30 days of support after every launch, from the same team that built your product.</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {["Hosting", "Updates", "Security", "Support"].map((t) => (
                <li key={t} className="rounded-pill border border-line px-3 py-1 text-[12px]">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="flex flex-col overflow-hidden rounded-[var(--r-lg)] bg-surface">
          <div aria-hidden="true" className="relative flex h-[260px] flex-col items-center justify-end gap-2 pb-6">
            <span className="absolute inset-x-[18%] top-6 h-[150px] bg-[linear-gradient(180deg,rgb(var(--brand-green)/0.08),rgb(var(--brand-green)/0.5))] [clip-path:polygon(0_0,100%_0,58%_100%,42%_100%)]" />
            <span className="absolute inset-x-[22%] top-8 flex justify-between">
              {AVATARS.map((a, n) => (
                <Avatar key={n} {...a} top={(n % 2) * 26} />
              ))}
            </span>
            <span className="relative grid h-14 w-14 place-items-center rounded-full bg-[rgb(var(--ink))] text-white">
              <LogoIcon className="h-7 w-auto" />
            </span>
            <span className="relative flex items-center gap-1 text-[13px] font-medium">
              <UserRound size={14} /> New lead
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-7">
            <p className="eyebrow">Business automation</p>
            <h3 className="text-[clamp(26px,2.6vw,36px)] font-semibold leading-[1.05] tracking-[-0.03em]">Leads that follow up on themselves.</h3>
            <p className="max-w-[44ch] text-[16px] text-muted">
              Lead follow-up, invoice reminders and onboarding that run without anyone pressing send, connected to your CRM.
            </p>
            <p className="mt-auto text-[14px] text-muted">Ask about it on your first call.</p>
          </div>
        </article>
      </div>
    </section>
  );
}
