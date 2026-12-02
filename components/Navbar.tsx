"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "@/components/ui/SmartLink";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { ChevronDown } from "lucide-react";
import SocialIcons from "./SocialIcons";
import { useContent } from "./ContentProvider";
import { useUI } from "./Providers";
import Button from "./ui/Button";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useViewer, type NavViewer } from "@/hooks/useViewer";
import type { Case } from "@/lib/casePosters";

/** "/services/web" is inside "Services"; "/" only matches exactly. */
const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
const EASE = [0.22, 1, 0.36, 1] as const;
type SubLink = { label: string; href: string; hint?: string };
// Pages added in code that the CMS nav may not list yet.
const EXTRA = [
  { label: "Team", href: "/team" },
  { label: "Testimonials", href: "/testimonials" },
];

/** Language pill. English is the only translation so far; Hindi is shown as coming soon (not selectable). */
function LangPill({ className = "" }: { className?: string }) {
  return (
    <div role="group" aria-label="Language" className={`inline-flex items-center rounded-pill bg-surface p-1 ${className}`}>
      <button type="button" aria-pressed="true" className="min-h-[36px] rounded-pill bg-fg px-3 text-[13px] font-semibold text-bg">
        EN
      </button>
      <button type="button" aria-disabled="true" title="Hindi is coming soon" className="group/soon relative min-h-[36px] cursor-not-allowed rounded-pill px-3 text-[13px] text-muted">
        हिं
        <span className="sr-only"> (coming soon)</span>
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-pill bg-surface px-2.5 py-1 text-[13px] text-fg opacity-0 shadow-panel transition-opacity group-hover/soon:opacity-100 group-focus-visible/soon:opacity-100">
          Coming soon
        </span>
      </button>
    </div>
  );
}

/** "Client login", or once signed in "Dashboard" with a profile initial. */
function Account({ viewer, loginHref, className = "" }: { viewer: NavViewer; loginHref: string; className?: string }) {
  if (!viewer.signedIn)
    return (
      <Link href={loginHref} className={`inline-flex min-h-[44px] items-center rounded-pill px-3 text-[15px] text-muted transition-colors hover:text-fg ${className}`}>
        Client login
      </Link>
    );
  return (
    <Link href={viewer.href} className={`group inline-flex min-h-[44px] items-center gap-2 rounded-pill py-1 pl-1 pr-4 text-[15px] font-medium hairline transition-colors hover:bg-fg/[0.06] ${className}`}>
      <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-accent text-[14px] font-bold uppercase text-on-accent">
        {viewer.name.slice(0, 1)}
      </span>
      Dashboard
      <span className="sr-only">, signed in as {viewer.name}</span>
    </Link>
  );
}

/**
 * A top-level link with an optional dropdown. The label stays a normal link; the chevron button (aria-expanded) opens
 * the panel, and so does hovering on devices that hover. Esc or moving focus away closes it.
 */
function NavItem({ label, href, items, path }: { label: string; href: string; items?: SubLink[]; path: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const active = isActive(path, href);
  useEffect(() => setOpen(false), [path]);
  const hover = (on: boolean) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(on), on ? 60 : 160);
  };
  const link = `inline-flex min-h-[44px] items-center text-[15px] transition-colors duration-200 hover:text-fg ${active ? "text-fg" : "text-muted"}`;

  if (!items?.length)
    return (
      <li>
        <Link href={href} aria-current={active ? "page" : undefined} className={`${link} px-3`}>
          {label}
        </Link>
      </li>
    );
  return (
    <li
      className="relative flex items-center"
      onPointerEnter={(e) => e.pointerType === "mouse" && hover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && hover(false)}
      onKeyDown={(e) => e.key === "Escape" && open && (setOpen(false), btn.current?.focus())}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <Link href={href} aria-current={active ? "page" : undefined} className={`${link} pl-3`}>
        {label}
      </Link>
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label} menu`}
        onClick={() => setOpen((o) => !o)}
        className="grid h-11 w-8 place-items-center text-muted transition-colors hover:text-fg"
      >
        <ChevronDown size={15} aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id={id}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: EASE }}
            className="absolute left-1/2 top-full z-10 w-[min(560px,80vw)] -translate-x-1/2 pt-3"
          >
            <ul className="grid gap-1 bg-surface p-3 shadow-[var(--shadow-float)] sm:grid-cols-2">{/* taste-skill-ignore: a real floating menu */}
              {items.map((it) => (
                <li key={it.href}>
                  <Link href={it.href} className="flex min-h-[44px] flex-col justify-center rounded-lg px-3 py-2 transition-colors hover:bg-fg/[0.06]">
                    <span className="text-[15px] font-medium text-fg">{it.label}</span>
                    {it.hint && <span className="text-[13px] text-muted">{it.hint}</span>}
                  </Link>
                </li>
              ))}
              <li className="sm:col-span-2">
                <Link href={href} className="flex min-h-[44px] items-center rounded-lg px-3 text-[15px] font-semibold text-accent transition-colors hover:bg-fg/[0.06]">
                  All {label.toLowerCase()} →
                </Link>
              </li>
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/**
 * One plain bar: the wordmark, the links (Services and Work open dropdowns), the language toggle, client login or
 * Dashboard, and the one lime action. Transparent over the top of the page, a solid ground once scrolled; it slides
 * away while scrolling down and returns on any deliberate scroll up. Phones show the wordmark, the action and a "Menu"
 * word, which opens a full-screen list (focus trapped, Esc closes, aria-expanded on the toggle).
 */
export default function Navbar() {
  const { site, services, cases, testimonials } = useContent();
  const { lockScroll } = useUI();
  const path = usePathname();
  const viewer = useViewer(path);
  const [away, setAway] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  const links = site.NAV.filter((l) => l.href !== "/").slice(0, 5);
  // /testimonials 404s until the CMS has some, so it only appears in the menu then.
  const menu = [...site.NAV, ...EXTRA.filter((e) => !site.NAV.some((l) => l.href === e.href))].filter((l) => l.href !== "/testimonials" || testimonials.length);
  const dropdowns: Record<string, SubLink[]> = {
    "/services": services.slice(0, 8).map((s) => ({ label: s.name, href: `/services/${s.id}` })),
    "/work": (cases as Case[]).slice(0, 6).map((c) => ({ label: c.title.split(":")[0], href: `/work/${c.slug}`, hint: c.sector })),
  };

  useEffect(() => {
    // Away once past 80px while scrolling down; back on any deliberate scroll up (>6px). Solid as soon as the page moves.
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 8);
      if (y <= 80) setAway(false);
      else if (Math.abs(y - last) > 6) setAway(y > last);
      else return;
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => lockScroll(open), [open, lockScroll]);
  useFocusTrap(panel, open, close);

  const cta = (
    <Button href="#audit" variant="accent" className="!min-h-[44px] !px-5 text-[15px]">
      Get a free audit
    </Button>
  );

  return (
    <>
      <header
        className={`nav-intro fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-500 ease-brand ${solid || open ? "bg-bg" : "bg-transparent"} ${away && !open ? "-translate-y-full" : ""}`}
      >
        <nav aria-label="Primary" className="container-x flex h-[68px] items-center justify-between gap-4 lg:h-[76px]">
          <Link href="/" className="flex min-h-[44px] shrink-0 items-center text-[22px] font-semibold tracking-[-0.04em]" aria-label="Gravityy Studio, home">
            gravityy
          </Link>
          <ul className="hidden items-center lg:flex">
            {links.map((l) => (
              <NavItem key={l.href} label={l.label} href={l.href} items={dropdowns[l.href]} path={path} />
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <LangPill className="hidden xl:inline-flex" />
            <span className="hidden lg:contents">
              <Account viewer={viewer} loginHref={site.clientLoginHref} />
            </span>
            {cta}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="inline-flex min-h-[44px] items-center px-2 text-[15px] font-semibold lg:hidden"
            >
              Menu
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
            // data-lenis-prevent: the overlay scrolls natively (smooth, momentum) while Lenis holds the page still
            data-lenis-prevent
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain scroll-smooth bg-bg px-4 pb-8 pt-3 sm:px-6 lg:px-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between">
              <Link href="/" onClick={close} className="flex min-h-[44px] items-center text-[22px] font-semibold tracking-[-0.04em]" aria-label="Gravityy Studio, home">
                gravityy
              </Link>
              <button type="button" onClick={close} className="inline-flex min-h-[44px] items-center px-2 text-[15px] font-semibold">
                Close
              </button>
            </div>
            <m.ul
              className="mx-auto mt-8 grid w-full max-w-[1280px] gap-x-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3"
              initial="hide"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } }}
            >
              {menu.map((l) => {
                return (
                  <m.li key={l.href} className="overflow-hidden" variants={{ hide: { y: "100%", opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 0.6, ease: EASE } } }}>
                    <Link
                      href={l.href}
                      onClick={close}
                      aria-current={isActive(path, l.href) ? "page" : undefined}
                      className={`flex min-h-[56px] items-center py-2 text-[clamp(32px,4.4vw,56px)] font-semibold leading-none tracking-[-0.03em] transition-colors hover:text-fg ${isActive(path, l.href) ? "text-fg" : "text-muted"}`}
                    >
                      {l.label}
                    </Link>
                  </m.li>
                );
              })}
            </m.ul>
            <m.div
              className="mx-auto mt-auto flex w-full max-w-[1280px] flex-wrap items-center gap-3 pt-10"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.5, ease: EASE } }}
            >
              <Button href="#audit" variant="accent" onClick={close}>
                Get a free audit
              </Button>
              <Account viewer={viewer} loginHref={site.clientLoginHref} />
              <SocialIcons social={site.social ?? []} email={site.email} className="sm:ml-auto" />
              <LangPill />
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
