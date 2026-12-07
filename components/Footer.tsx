import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";
import FooterNewsletter from "./FooterNewsletter";

// The bare platform home pages in the CMS are placeholders, not profiles; only real profile links are shown.
const isProfile = (href: string) => /^https?:\/\//.test(href) && !/^https?:\/\/(www\.)?[a-z]+\.com\/?$/i.test(href);

/**
 * Footer (black): the links in large type, each with an arrow that shifts on hover, then the newsletter, the language
 * note, the © line and the legal links.
 */
export default async function Footer() {
  const { site } = await getContent();
  const big = [
    ...(site.social ?? []).filter((s) => isProfile(s.href)).map((s) => ({ label: s.label, href: s.href, external: true })),
    { label: "Email", href: `mailto:${site.email}`, external: true },
    { label: "Projects", href: "/work", external: false },
    { label: "Services", href: "/services", external: false },
    { label: "Pricing", href: "/pricing", external: false },
    { label: "Free audit", href: "/contact#audit", external: false },
    { label: "Blog", href: "/blog", external: false },
  ];
  return (
    <footer data-theme="dark" className="cv">
      <div className="container-x pb-section pt-8">
        <ul className="grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
          {big.map((l) => {
            const inner = (
              <>
                {l.label}
                <span aria-hidden="true" className="arrow ml-1 text-[0.5em] text-muted">
                  ↗
                </span>
                {l.external && !l.href.startsWith("mailto:") && <span className="sr-only"> (opens in a new tab)</span>}
              </>
            );
            const cls = "arrow-link inline-flex min-h-[48px] items-center text-[clamp(24px,2.6vw,36px)] font-medium tracking-[-0.02em] transition-opacity hover:opacity-70";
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
              <Link href={site.clientLoginHref} className="inline-flex min-h-[44px] items-center hover:text-fg">
                Client login
              </Link>
              <span>
                English · <span title="Hindi is coming soon">हिं coming soon</span>
              </span>
            </p>
            <p>
              © 2026 Gravityy Studio. Made in India, working worldwide. Stock photos and video:{" "}
              <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-fg">
                Pexels
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
