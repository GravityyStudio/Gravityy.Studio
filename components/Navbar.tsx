"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/SmartLink";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useContent } from "./ContentProvider";
import { useUI } from "./Providers";
import Button from "./ui/Button";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useViewer, type NavViewer } from "@/hooks/useViewer";

/** "/services/web" is inside "Services"; "/" only matches exactly. */
const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
const EASE = [0.22, 1, 0.36, 1] as const;
// Page links; on the home page each also has a section (id) that is highlighted while it is in view.
const LINKS = [
  { label: "Services", href: "/services", id: "services" },
  { label: "Work", href: "/work", id: "work" },
  { label: "Process", href: "/process", id: "process" },
  { label: "Pricing", href: "/pricing", id: "pricing" },
  { label: "FAQ", href: "/faq", id: "faq" },
];
const MORE = [
  { label: "Solutions", href: "/solutions" },
  { label: "Team", href: "/team" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];
const AUDIT = "/#audit";

/** Language switch. English is the only translation so far; Hindi is disabled with a "coming soon" tooltip. */
function LangSwitch({ className = "" }: { className?: string }) {
  return (
    <div role="group" aria-label="Language" className={`inline-flex items-center rounded-sm bg-surface p-1 ${className}`}>
      <button type="button" aria-pressed="true" className="min-h-[36px] rounded-chip bg-fg px-3 text-[14px] font-medium text-ink">
        EN
      </button>
      <button type="button" aria-disabled="true" aria-describedby="lang-soon" className="group/soon relative min-h-[36px] cursor-not-allowed rounded-chip px-3 text-[14px] text-muted">
        हिं
        <span className="sr-only"> (coming soon)</span>
        <span
          id="lang-soon"
          role="tooltip"
          className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-chip bg-surface px-2.5 py-1 text-[14px] text-fg opacity-0 transition-opacity duration-200 group-hover/soon:opacity-100 group-focus-visible/soon:opacity-100"
        >
          Coming soon
        </span>
      </button>
    </div>
  );
}

/** "Client login" (ghost button), or once signed in "Dashboard" with a profile initial. */
function Account({ viewer, loginHref }: { viewer: NavViewer; loginHref: string }) {
  if (!viewer.signedIn)
    return (
      <Button href={loginHref} variant="ghost" className="!min-h-[44px] !px-4 text-[15px]">
        Client login
      </Button>
    );
  return (
    <Link href={viewer.href} className="btn btn-ghost !min-h-[44px] gap-2 !pl-1.5 !pr-4 text-[15px]">
      <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-chip bg-action text-[14px] font-bold uppercase text-fg">
        {viewer.name.slice(0, 1)}
      </span>
      Dashboard
      <span className="sr-only">, signed in as {viewer.name}</span>
    </Link>
  );
}

/** Highlights the home section in view (IntersectionObserver on the sections the links point to). */
function useSectionInView(active: boolean) {
  const [inView, setInView] = useState<string | null>(null);
  useEffect(() => {
    if (!active) return setInView(null);
    const els = LINKS.map((l) => document.getElementById(l.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setInView(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [active]);
  return inView;
}

/**
 * Sticky navigation on a blurred black bar: wordmark, five links, the language switch, client login and the one
 * primary action (the free audit, which lives in the home hero). On the home page the link for the section in view is
 * highlighted; elsewhere the current page is. Below 1024px a menu button opens a full-screen sheet (focus trapped,
 * Esc closes, aria-expanded on the toggle).
 */
export default function Navbar() {
  const { site } = useContent();
  const { lockScroll } = useUI();
  const path = usePathname();
  const viewer = useViewer(path);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const inView = useSectionInView(path === "/");
  const close = () => setOpen(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => lockScroll(open), [open, lockScroll]);
  useFocusTrap(panel, open, () => (close(), toggle.current?.focus()));

  const current = (l: (typeof LINKS)[number]) => (path === "/" ? inView === l.id : isActive(path, l.href));

  return (
    <>
      {/* taste-skill-ignore: the brief asks for a blurred black bar */}
      <header className="nav-intro fixed inset-x-0 top-0 z-50 bg-bg/80 backdrop-blur-md">
        <nav aria-label="Primary" className="container-x flex h-[72px] items-center justify-between gap-4">
          <Link href="/" className="flex min-h-[44px] shrink-0 items-center font-display text-[24px] font-[850] tracking-[-0.04em]" aria-label="Gravityy Studio, home">
            gravityy
          </Link>
          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={current(l) ? (path === "/" ? "true" : "page") : undefined}
                  className={`inline-flex min-h-[44px] items-center rounded-sm px-3 text-[16px] transition-colors duration-200 hover:bg-surface hover:text-fg ${current(l) ? "text-fg" : "text-muted"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <LangSwitch className="hidden xl:inline-flex" />
            <span className="hidden lg:contents">
              <Account viewer={viewer} loginHref={site.clientLoginHref} />
            </span>
            <Button href={AUDIT} variant="accent" className="!min-h-[44px] !px-4 text-[15px]">
              Get a free audit
            </Button>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label="Open menu"
              className="grid h-11 w-11 place-items-center rounded-sm transition-colors hover:bg-surface lg:hidden"
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            key="menu"
            id="site-menu"
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            // data-lenis-prevent: the sheet scrolls natively while Lenis holds the page still
            data-lenis-prevent
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-bg px-6 pb-8 pt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div className="flex h-[60px] items-center justify-between">
              <Link href="/" onClick={close} className="flex min-h-[44px] items-center font-display text-[24px] font-[850] tracking-[-0.04em]" aria-label="Gravityy Studio, home">
                gravityy
              </Link>
              <button type="button" onClick={close} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-sm transition-colors hover:bg-surface">
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <ul className="mt-8 flex flex-col">
              {[...LINKS, ...MORE].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={close}
                    aria-current={isActive(path, l.href) ? "page" : undefined}
                    className={`flex min-h-[56px] items-center text-[32px] font-bold tracking-[-0.03em] transition-colors hover:text-fg ${isActive(path, l.href) ? "text-fg" : "text-muted"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-3 pt-10">
              <Button href={AUDIT} variant="accent" onClick={close}>
                Get a free audit
              </Button>
              <Account viewer={viewer} loginHref={site.clientLoginHref} />
              <LangSwitch className="self-start" />
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
