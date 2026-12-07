"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/SmartLink";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { useContent } from "./ContentProvider";
import { useUI } from "./Providers";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useViewer } from "@/hooks/useViewer";
import { prefersReduced } from "@/lib/motion";
import { useThemeMode } from "@/hooks/useThemeMode";
import { LogoIcon } from "@/components/ui/Logo";
import ThemeSwitch from "@/components/ui/ThemeSwitch";
import { Menu as MenuIcon, X } from "lucide-react";

/** "/services/web" is inside "Services"; "/" only matches exactly. */
const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
const EASE = [0.22, 1, 0.36, 1] as const;
const LINKS = [
  { label: "Projects", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Process", href: "/process" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];
const MORE = [
  { label: "Solutions", href: "/solutions" },
  { label: "Studio", href: "/team" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
  { label: "Free website audit", href: "/contact#audit" },
];
const CTA = { label: "Start a Project", href: "/contact#project" };

/**
 * Header. At the top of a page: the logo, the links spread in a transparent bar, the theme switch (Light / Dark /
 * System) and the "Start a Project" pill. Past 80px the links condense into a floating pill. It hides on a fast scroll
 * down and returns on any scroll up; over a dark section, or in dark mode, the logo and the CTA invert. Phones: a
 * hamburger opens a full-screen list whose links rise in one after another, with the theme switch below them
 * (focus trapped, Esc closes).
 */
export default function Navbar() {
  const { site } = useContent();
  const { lockScroll } = useUI();
  const path = usePathname();
  const viewer = useViewer(path);
  const [open, setOpen] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const { resolved } = useThemeMode();
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => lockScroll(open), [open, lockScroll]);
  useFocusTrap(panel, open, () => (close(), toggle.current?.focus()));

  // One scroll handler: condensed past 80px; hidden on a fast scroll down past 400px; shown on any scroll up;
  // inverted when the section under the bar is dark.
  useEffect(() => {
    let lastY = window.scrollY;
    let lastT = performance.now();
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const t = performance.now();
      const v = ((y - lastY) / Math.max(1, t - lastT)) * 1000; // px/s
      setCondensed(y > 80);
      if (y < lastY) setHidden(false);
      else if (v > 900 && y > 400 && !prefersReduced()) setHidden(true);
      const under = document.elementsFromPoint(window.innerWidth / 2, 40).find((el) => !el.closest("[data-header]"));
      setOnDark(under?.closest("[data-theme]")?.getAttribute("data-theme") === "dark");
      lastY = y;
      lastT = t;
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => (window.removeEventListener("scroll", onScroll), cancelAnimationFrame(frame));
  }, [path]);

  const linkCls = (href: string) =>
    `inline-flex min-h-[44px] items-center rounded-pill px-3 text-[15px] transition-opacity duration-200 hover:opacity-60 ${isActive(path, href) ? "font-semibold" : ""}`;
  // the bar sits on a dark surface: a data-theme="dark" section, or any section in dark mode
  const overDark = onDark || resolved === "dark";
  const ink = overDark ? "text-white" : "text-[rgb(var(--ink))]";
  const ctaCls = overDark ? "bg-white text-[rgb(var(--ink))]" : "bg-[rgb(var(--ink))] text-white";
  // phones, condensed: the whole bar is one floating pill in the mode's surface colour
  const pillInk = "max-lg:text-[rgb(var(--nav-ink))]";

  return (
    <>
      <header
        data-header
        className={`nav-intro fixed inset-x-0 top-0 z-50 ${hidden && !open ? "is-hidden" : ""} ${condensed ? "is-condensed" : ""} ${onDark ? "on-dark" : ""}`}
      >
        {/* phones: once scrolled, the whole bar becomes one white floating pill so it never sits on top of text */}
        <nav
          aria-label="Primary"
          className={`container-x flex h-[76px] items-center justify-between gap-4 transition-[background-color,box-shadow,margin] duration-300 ${condensed ? "max-lg:mx-3 max-lg:mt-3 max-lg:h-[60px] max-lg:w-auto max-lg:rounded-pill max-lg:bg-[rgb(var(--nav-pill))] max-lg:shadow-[var(--shadow-float)]" : ""}`}
        >
          <Link
            href="/"
            className={`flex min-h-[44px] shrink-0 items-center transition-colors duration-300 ${ink} ${condensed ? pillInk : ""}`}
            aria-label="Gravityy Studio, home"
          >
            <LogoIcon className="h-9 w-auto max-lg:h-8" />
          </Link>
          <ul className={`nav-pill hidden items-center rounded-pill px-2 lg:flex ${condensed ? "gap-0" : "gap-4"} ${ink}`}>
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(path, l.href) ? "page" : undefined} className={linkCls(l.href)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <ThemeSwitch className={`hidden lg:inline-flex ${ink}`} />
            {!viewer.signedIn ? (
              <Link
                href={site.clientLoginHref}
                className={`hidden min-h-[44px] items-center rounded-pill px-3 text-[15px] transition-opacity hover:opacity-60 xl:inline-flex ${ink}`}
              >
                Client login
              </Link>
            ) : (
              <Link
                href={viewer.href}
                className={`hidden min-h-[44px] items-center rounded-pill px-3 text-[15px] transition-opacity hover:opacity-60 xl:inline-flex ${ink}`}
              >
                Dashboard<span className="sr-only">, signed in as {viewer.name}</span>
              </Link>
            )}
            <Link
              href={CTA.href}
              className={`inline-flex min-h-[44px] items-center rounded-pill px-5 text-[15px] font-medium transition-colors duration-200 hover:bg-[rgb(var(--accent))] hover:text-[rgb(var(--ink))] max-sm:px-4 max-sm:text-[14px] ${ctaCls} ${condensed ? "max-lg:bg-[rgb(var(--nav-ink))] max-lg:text-[rgb(var(--nav-pill))]" : ""}`}
            >
              {CTA.label}
            </Link>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label="Open menu"
              className={`grid h-11 w-11 place-items-center rounded-pill transition-colors lg:hidden ${condensed ? "bg-[rgb(var(--nav-ink)/0.08)] text-[rgb(var(--nav-ink))]" : overDark ? "bg-white/10 text-white" : "bg-white text-[rgb(var(--ink))]"}`}
            >
              <MenuIcon size={20} aria-hidden="true" />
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
            data-theme="dark"
            // data-lenis-prevent: the sheet scrolls natively while Lenis holds the page still
            data-lenis-prevent
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain px-[var(--gutter)] pb-8 pt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div className="flex h-[64px] items-center justify-between">
              <Link href="/" onClick={close} className="flex min-h-[44px] items-center" aria-label="Gravityy Studio, home">
                <LogoIcon className="h-8 w-auto" />
              </Link>
              <button type="button" onClick={close} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-pill bg-white/10">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <m.ul className="mt-8 flex flex-col" initial="hide" animate="show" variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}>
              {[...LINKS, ...MORE].map((l) => (
                <m.li key={l.href} className="overflow-hidden" variants={{ hide: { y: "100%" }, show: { y: 0, transition: { duration: 0.6, ease: EASE } } }}>
                  <Link
                    href={l.href}
                    onClick={close}
                    aria-current={isActive(path, l.href) ? "page" : undefined}
                    className={`flex min-h-[56px] items-center text-[clamp(36px,9vw,56px)] font-semibold leading-none tracking-[-0.04em] transition-opacity hover:opacity-60 ${isActive(path, l.href) ? "" : "text-muted"}`}
                  >
                    {l.label}
                  </Link>
                </m.li>
              ))}
            </m.ul>
            <div className="mt-10 flex flex-col gap-3">
              <p className="text-[14px] text-muted">Theme</p>
              <ThemeSwitch labels className="w-fit" />
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-10">
              <Link href={CTA.href} onClick={close} className="btn btn-primary">
                {CTA.label}
              </Link>
              <Link href={viewer.signedIn ? viewer.href : site.clientLoginHref} onClick={close} className="btn btn-ghost">
                {viewer.signedIn ? "Dashboard" : "Client login"}
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
