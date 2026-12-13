"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/SmartLink";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { useContent } from "./ContentProvider";
import { useUI } from "./Providers";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useViewer } from "@/hooks/useViewer";
import { useThemeMode } from "@/hooks/useThemeMode";
import { LogoIcon } from "@/components/ui/Logo";
import ThemeSwitch from "@/components/ui/ThemeSwitch";
import {
  ArrowUpRight,
  BookOpen,
  CircleHelp,
  FolderKanban,
  House,
  Layers,
  LayoutDashboard,
  Lightbulb,
  LogIn,
  Mail,
  Menu as MenuIcon,
  Tag,
  Users,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";

/** "/services/web" is inside "Services"; "/" only matches exactly. */
const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
const EASE = [0.22, 1, 0.36, 1] as const;
type NavLink = { label: string; href: string; icon: LucideIcon };
const LINKS: NavLink[] = [
  { label: "Home", href: "/", icon: House },
  { label: "Work", href: "/work", icon: FolderKanban },
  { label: "Services", href: "/services", icon: Layers },
  { label: "Process", href: "/process", icon: Workflow },
  { label: "Pricing", href: "/pricing", icon: Tag },
  { label: "Contact", href: "/contact", icon: Mail },
];
const MORE: NavLink[] = [
  { label: "Solutions", href: "/solutions", icon: Lightbulb },
  { label: "Studio", href: "/team", icon: Users },
  { label: "Blog", href: "/blog", icon: BookOpen },
  { label: "FAQ", href: "/faq", icon: CircleHelp },
];
const CTA = { label: "Join us", href: "/contact#project" };

/**
 * Header. At the top of a page: the logo, the links spread in a transparent bar, the theme switch (Light / Dark /
 * System) and the "Start a project" pill, with the links centred. It stays fixed while scrolling: past 80px the links
 * condense into a floating pill; over a dark section, or in dark mode, the logo and the CTA invert. Links get a green
 * underline on hover and under the current page. Phones: a
 * hamburger opens a full-screen list, each link with its icon, whose links rise in one after another, with the theme switch below them
 * (focus trapped, Esc closes).
 */
export default function Navbar() {
  const { site } = useContent();
  const { lockScroll } = useUI();
  const path = usePathname();
  const viewer = useViewer(path);
  const [open, setOpen] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const { resolved } = useThemeMode();
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Sign in / Join us toggle: a pill slides under whichever side is pointed at, focused or pressed (Join us at rest)
  const tog = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState(1);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  useEffect(() => {
    const el = tog.current;
    if (!el) return;
    const place = () => {
      const a = el.querySelectorAll("a")[hot];
      setPill(a && a.offsetWidth ? { left: a.offsetLeft, width: a.offsetWidth } : null);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hot, viewer.signedIn]);
  const close = () => setOpen(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => lockScroll(open), [open, lockScroll]);
  useFocusTrap(panel, open, () => (close(), toggle.current?.focus()));

  // One scroll handler: condensed past 80px; inverted when the section under the bar is dark.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setCondensed(window.scrollY > 80);
      const under = document.elementsFromPoint(window.innerWidth / 2, 40).find((el) => !el.closest("[data-header]"));
      setOnDark(under?.closest("[data-theme]")?.getAttribute("data-theme") === "dark");
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => (window.removeEventListener("scroll", onScroll), cancelAnimationFrame(frame));
  }, [path]);

  const linkCls = (href: string) =>
    `nav-link inline-flex min-h-[44px] items-center rounded-pill px-3 text-[15px] ${isActive(path, href) ? "font-semibold" : ""}`;
  // the bar sits on a dark surface: a data-theme="dark" section, or any section in dark mode
  const overDark = onDark || resolved === "dark";
  const ink = overDark ? "text-white" : "text-[rgb(var(--ink))]";
  const ctaCls = overDark ? "bg-white text-[rgb(var(--ink))]" : "bg-[rgb(var(--ink))] text-white";
  // phones, condensed: the whole bar is one floating pill in the mode's surface colour
  const pillInk = "max-lg:text-[rgb(var(--nav-ink))]";

  return (
    <>
      <header data-header className={`nav-intro fixed inset-x-0 top-0 z-50 ${condensed ? "is-condensed" : ""} ${onDark ? "on-dark" : ""}`}>
        {/* phones: once scrolled, the whole bar becomes one white floating pill so it never sits on top of text */}
        <nav
          aria-label="Primary"
          className={`container-x flex h-[76px] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] transition-[background-color,box-shadow,margin] duration-300 ${condensed ? "max-lg:mx-3 max-lg:mt-3 max-lg:h-[60px] max-lg:w-auto max-lg:rounded-pill max-lg:bg-[rgb(var(--nav-pill))] max-lg:shadow-[var(--shadow-float)]" : ""}`}
        >
          <Link
            href="/"
            className={`flex min-h-[44px] w-fit shrink-0 items-center transition-colors duration-300 ${ink} ${condensed ? pillInk : ""}`}
            aria-label="Gravityy Studio, home"
          >
            <LogoIcon className="h-9 w-auto max-lg:h-8" />
          </Link>
          <ul className={`nav-pill hidden items-center rounded-pill px-2 lg:flex ${condensed ? "gap-0" : "gap-1 xl:gap-4"} ${ink}`}>
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(path, l.href) ? "page" : undefined} className={linkCls(l.href)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 lg:justify-self-end">
            <ThemeSwitch className={`hidden lg:inline-flex ${ink}`} />
            {/* Sign in / Join us as one two-way toggle (from xl, where both show); below xl Join us is a plain button */}
            <div
              ref={tog}
              onMouseLeave={() => setHot(1)}
              className={`relative flex items-center xl:rounded-pill xl:border xl:p-1 ${overDark ? "xl:border-white/25" : "xl:border-[rgb(var(--ink)/0.15)]"}`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-1 hidden rounded-pill transition-[left,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none xl:block ${overDark ? "bg-white" : "bg-[rgb(var(--ink))]"}`}
                style={pill ? { left: pill.left, width: pill.width } : { opacity: 0 }}
              />
              <Link
                href={viewer.signedIn ? viewer.href : site.clientLoginHref}
                onMouseEnter={() => setHot(0)}
                onFocus={() => setHot(0)}
                onPointerDown={() => setHot(0)}
                onBlur={() => setHot(1)}
                className={`relative hidden min-h-[40px] items-center whitespace-nowrap rounded-pill px-4 text-[15px] transition-colors duration-500 xl:inline-flex ${hot === 0 ? (overDark ? "text-[rgb(var(--ink))]" : "text-white") : ink}`}
              >
                {viewer.signedIn ? (
                  <LayoutDashboard size={16} aria-hidden="true" className="mr-1.5" />
                ) : (
                  <LogIn size={16} aria-hidden="true" className="mr-1.5" />
                )}
                {viewer.signedIn ? "Dashboard" : "Sign in"}
                {viewer.signedIn && <span className="sr-only">, signed in as {viewer.name}</span>}
              </Link>
              <Link
                href={CTA.href}
                onMouseEnter={() => setHot(1)}
                onFocus={() => setHot(1)}
                className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap rounded-pill px-5 text-[15px] font-medium transition-colors duration-500 max-xl:hover:bg-[rgb(var(--accent))] max-xl:hover:text-[rgb(var(--ink))] max-sm:px-4 max-sm:text-[14px] xl:min-h-[40px] xl:bg-transparent ${ctaCls} ${hot === 1 ? (overDark ? "xl:text-[rgb(var(--ink))]" : "xl:text-white") : overDark ? "xl:text-white" : "xl:text-[rgb(var(--ink))]"} ${condensed ? "max-lg:bg-[rgb(var(--nav-ink))] max-lg:text-[rgb(var(--nav-pill))]" : ""}`}
              >
                {CTA.label}
              </Link>
            </div>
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
            <m.ul
              className="mt-6 flex flex-col gap-1"
              initial="hide"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
            >
              {[...LINKS, ...MORE].map((l) => (
                <m.li key={l.href} className="overflow-hidden" variants={{ hide: { y: "100%" }, show: { y: 0, transition: { duration: 0.6, ease: EASE } } }}>
                  <Link
                    href={l.href}
                    onClick={close}
                    aria-current={isActive(path, l.href) ? "page" : undefined}
                    className={`flex min-h-[52px] items-center gap-4 text-[clamp(22px,6vw,30px)] font-semibold leading-none tracking-[-0.03em] transition-opacity hover:opacity-60 ${isActive(path, l.href) ? "" : "text-muted"}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${isActive(path, l.href) ? "bg-[rgb(var(--brand-green))] text-[rgb(var(--ink))]" : "bg-white/10 text-white"}`}
                    >
                      <l.icon size={18} />
                    </span>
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
              <Link href={CTA.href} onClick={close} className="btn btn-primary gap-2">
                {CTA.label} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link href={viewer.signedIn ? viewer.href : site.clientLoginHref} onClick={close} className="btn btn-ghost gap-2">
                {viewer.signedIn ? <LayoutDashboard size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
                {viewer.signedIn ? "Dashboard" : "Sign in"}
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
