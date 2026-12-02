import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";
import FooterNewsletter from "./FooterNewsletter";

const linkCls = "inline-flex min-h-[44px] items-center text-muted transition-colors duration-200 hover:text-fg";

/**
 * Footer: the newsletter and the link columns, the giant "gravityy" wordmark (the page's second signature moment,
 * decorative), then the © line with Privacy, Terms and the Pexels credit.
 */
export default async function Footer() {
  const { site } = await getContent();
  return (
    <footer className="cv relative overflow-hidden bg-bg pt-section">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-6 lg:col-span-4">
          <p className="max-w-[30ch] text-[20px] leading-[32px]">Design, engineering and automation for teams that want one partner for the whole system.</p>
          <FooterNewsletter />
        </div>
        {site.FOOTER.map((c) => (
          <nav key={c.title} aria-label={c.title} className="lg:col-span-2 lg:first-of-type:col-start-7">
            <h2 className="mb-2 text-[16px] font-medium">{c.title}</h2>
            <ul className="flex flex-col">
              {c.links.map((l) => {
                const href = l.href === "#audit" ? "/#audit" : l.href;
                return (
                  <li key={l.label}>
                    {href.startsWith("/") ? (
                      <Link href={href} className={linkCls}>
                        {l.label}
                      </Link>
                    ) : (
                      <a href={href} className={linkCls}>
                        {l.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>

      {/* decorative: the name across the full width in the raised tone (SVG text, so it is a picture to assistive tech
          and contrast checkers), scaled to the viewport with no horizontal scroll */}
      <svg aria-hidden="true" focusable="false" viewBox="0 0 1000 230" className="mt-section block w-full select-none" preserveAspectRatio="xMidYMid meet">
        <text x="500" y="182" textAnchor="middle" textLength="980" lengthAdjust="spacingAndGlyphs" className="fill-surface font-display" style={{ fontSize: 236, fontWeight: 900, letterSpacing: "-0.06em" }}>
          gravityy
        </text>
      </svg>

      <div className="container-x flex flex-col gap-2 py-8 text-[14px] text-muted lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-6">
        <p>© 2026 Gravityy Studio. Made in India, working worldwide.</p>
        <p className="flex flex-wrap items-center gap-x-5">
          <Link href="/privacy" className={linkCls}>
            Privacy
          </Link>
          <Link href="/terms" className={linkCls}>
            Terms
          </Link>
          <span>
            Stock photos and video:{" "}
            <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className={`${linkCls} underline underline-offset-4`}>
              Pexels
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
