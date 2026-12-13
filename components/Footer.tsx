import { ArrowUpRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";
import FooterNewsletter from "./FooterNewsletter";
import { LogoHorizontal } from "./ui/Logo";
import { socialIcon } from "./ui/BrandIcons";
import DotWordmark from "./ui/DotWordmark";

// The bare platform home pages in the CMS are placeholders, not profiles; only real profile links are shown.
const isProfile = (href: string) => /^https?:\/\//.test(href) && !/^https?:\/\/(www\.)?[a-z]+\.com\/?$/i.test(href);

/**
 * Footer (black): the horizontal logo with the social icons (every real profile URL set in Admin → Site settings), the links in large type, each with an arrow that shifts on hover, then the newsletter, the legal
 * links and the © line, and the dot-matrix wordmark that reacts to the pointer.
 */
export default async function Footer() {
  const { site } = await getContent();
  const social = (site.social ?? []).filter((s) => s.label && isProfile(s.href));
  const big = [
    { label: "Email", href: `mailto:${site.email}`, external: true },
    { label: "Work", href: "/work", external: false },
    { label: "Services", href: "/services", external: false },
    { label: "Solutions", href: "/solutions", external: false },
    { label: "Pricing", href: "/pricing", external: false },
    { label: "Free audit", href: "/contact#audit", external: false },
    { label: "Blog", href: "/blog", external: false },
  ];
  return (
    <footer data-theme="dark" className="cv">
      <div className="container-x pb-[clamp(32px,4vw,56px)] pt-[clamp(48px,7vw,96px)]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Link href="/" aria-label="Gravityy Studio, home" className="inline-flex">
            <LogoHorizontal className="h-[clamp(44px,7vw,88px)] w-auto max-w-full" />
          </Link>
          {social.length > 0 && (
            <ul aria-label="Social media" className="flex flex-wrap gap-2">
              {social.map((s) => {
                const Icon = socialIcon(s.label);
                return (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (opens in a new tab)`}
                      className="grid h-12 w-12 place-items-center rounded-pill bg-white/10 transition-colors hover:bg-[rgb(var(--accent))] hover:text-[rgb(var(--ink))]"
                    >
                      <Icon size={20} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <ul className="mt-[clamp(40px,6vw,80px)] grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
          {big.map((l) => {
            const inner = (
              <>
                {l.label}
                <span aria-hidden="true" className="arrow ml-1 text-[0.5em] text-muted">
                  <ArrowUpRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
                </span>
                {l.external && !l.href.startsWith("mailto:") && <span className="sr-only"> (opens in a new tab)</span>}
              </>
            );
            const cls =
              "arrow-link inline-flex min-h-[48px] items-center text-[clamp(24px,2.6vw,36px)] font-medium tracking-[-0.02em] transition-opacity hover:opacity-70";
            return (
              <li key={l.label}>
                {l.external ? (
                  <a href={l.href} className={cls} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {inner}
                  </a>
                ) : (
                  <Link href={l.href} className={cls}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-section grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <FooterNewsletter />
          </div>
          <div className="flex flex-col gap-2 text-[14px] text-muted lg:col-span-6 lg:col-start-7 lg:items-end">
            <p className="flex flex-wrap items-center gap-x-5">
              <Link href="/privacy" className="inline-flex min-h-[44px] items-center hover:text-fg">
                Privacy Policy
              </Link>
              <Link href="/terms" className="inline-flex min-h-[44px] items-center hover:text-fg">
                Terms
              </Link>
              <a href="#cookie-settings" className="inline-flex min-h-[44px] items-center hover:text-fg">
                Cookie settings
              </a>
              <Link href={site.clientLoginHref} className="inline-flex min-h-[44px] items-center hover:text-fg">
                Sign in
              </Link>
            </p>
            <p>© 2026 Gravityy Studio. Based in India. Working with clients worldwide.</p>
            <a href="#" className="inline-flex min-h-[44px] items-center font-mono text-[12px] uppercase tracking-[0.12em] hover:text-fg">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
      <div className="container-x pb-6">
        <DotWordmark />
      </div>
    </footer>
  );
}
