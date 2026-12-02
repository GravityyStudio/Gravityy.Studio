import Link from "@/components/ui/SmartLink";
import Button from "@/components/ui/Button";
import { getContent } from "@/lib/content";
import AuditForm from "./AuditForm";
import FooterNewsletter from "./FooterNewsletter";

const linkCls = "inline-flex min-h-[44px] items-center transition-opacity hover:opacity-60";

/**
 * Footer in two fields. On the dark ground: the free audit form (the site's one, #audit) and the newsletter. Then the
 * close, in the inverse colours: an invitation with one action, the contact links, the site links, the legal row,
 * and the name at the bottom, larger than the screen can hold, cut by the bottom edge.
 */
export default async function Footer() {
  const { site } = await getContent();
  const social = (site.social ?? []).filter((s) => s.href && !/^https?:\/\/(www\.)?(linkedin|instagram)\.com\/?$/.test(s.href));
  return (
    <footer className="cv relative">
      <div className="container-x pb-[clamp(96px,10vw,160px)] pt-[clamp(96px,12vw,200px)]">
        <AuditForm />
        <div className="mt-[clamp(72px,8vw,120px)] max-w-[420px]">
          <FooterNewsletter />
        </div>
      </div>

      <div className="relative overflow-hidden bg-fg text-bg">
        <div className="container-x grid gap-12 pt-[clamp(72px,9vw,140px)] lg:grid-cols-12 lg:gap-x-8">
          <div className="flex flex-col items-start gap-8 lg:col-span-7">
            <p className="text-[clamp(40px,5vw,80px)] font-semibold leading-[0.95] tracking-[-0.04em]">
              Have a project?
              <br />
              Let&apos;s land it.
            </p>
            <Button href="/contact" variant="accent">
              Start a project
            </Button>
          </div>
          <ul className="flex flex-col text-[16px] lg:col-span-3 lg:col-start-10">
            <li>
              <a href={`mailto:${site.email}`} className={linkCls}>
                {site.email}
              </a>
            </li>
            {social.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <Link href={site.clientLoginHref || "/login"} className={linkCls}>
                Client login
              </Link>
            </li>
          </ul>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 text-[16px] lg:col-span-12">
            {site.FOOTER.flatMap((c) => c.links)
              .filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i && !l.href.startsWith("mailto:") && l.href !== "#audit")
              .map((l) =>
                l.href.startsWith("/") ? (
                  <Link key={l.href} href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                ) : (
                  <a key={l.href} href={l.href} className={linkCls}>
                    {l.label}
                  </a>
                ),
              )}
          </nav>

          <p className="flex flex-col gap-y-1 text-[14px] lg:col-span-12 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-6">
            <span className="flex flex-wrap items-center gap-x-5">
              <span className="w-full sm:w-auto">© 2026 Gravityy Studio. All rights reserved.</span>
              <Link href="/privacy" className={linkCls}>
                Privacy
              </Link>
              <Link href="/terms" className={linkCls}>
                Terms
              </Link>
            </span>
            <span className="flex flex-col gap-x-5 sm:flex-row sm:flex-wrap sm:items-center">
              <span>
                Stock photos and video:{" "}
                <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className={`${linkCls} underline underline-offset-4`}>
                  Pexels
                </a>
              </span>
              <span>Made in India, working worldwide.</span>
            </span>
          </p>
        </div>
        {/* the name, cut by the bottom edge: readable from its upper two-thirds */}
        <p aria-hidden="true" className="container-x mt-6 select-none whitespace-nowrap text-[clamp(120px,32vw,560px)] font-semibold leading-[0.8] tracking-[-0.065em] [transform:translateY(22%)]">
          gravityy
        </p>
      </div>
    </footer>
  );
}
