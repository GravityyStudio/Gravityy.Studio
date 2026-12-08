"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Search, X } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import ThemeSwitch from "@/components/ui/ThemeSwitch";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { signOut } from "@/app/login/actions";
import { ADMIN_ALSO, ADMIN_NAV, portalNav, type NavGroup } from "./nav";

type Props = { kind: "admin" | "portal"; name: string; email: string; role: string; children: ReactNode };

/**
 * App frame for the client portal and the admin panel: an icon rail (labels from xl), a top bar with the section
 * title, a page search (Ctrl/⌘ K), the theme switch and the account; on phones and tablets the rail becomes a drawer.
 * Colours come from the site tokens, so Light / Dark / System apply here as everywhere else.
 */
export default function DashFrame({ kind, name, email, role, children }: Props) {
  const path = usePathname();
  const nav = kind === "admin" ? ADMIN_NAV : portalNav(role === "admin");
  const also = kind === "admin" ? ADMIN_ALSO : {};
  const root = nav[0].items[0][1];
  const on = (href: string) => path === href || (href !== root && path.startsWith(href + "/")) || Boolean(also[href]?.includes(path));
  const items = nav.flatMap((g) => g.items);
  const title = items.find(([, href]) => on(href))?.[0] ?? (kind === "admin" ? "Admin" : "Portal");
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLDivElement>(null);
  useFocusTrap(drawer, open, () => setOpen(false));
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => void (document.documentElement.style.overflow = "");
  }, [open]);

  // The admin menu is taller than most screens, so the rail scrolls: fade the edge that hides more links,
  // and bring the current page's link into view.
  const rail = useRef<HTMLElement>(null);
  const [edge, setEdge] = useState({ top: false, bottom: false });
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const a = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (a && (a.offsetTop < el.scrollTop || a.offsetTop + a.offsetHeight > el.scrollTop + el.clientHeight)) {
      el.scrollTop = a.offsetTop - el.clientHeight / 2;
    }
    const update = () => setEdge({ top: el.scrollTop > 2, bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 2 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [path]);
  const fade = `linear-gradient(to bottom, transparent 0, #000 ${edge.top ? 32 : 0}px, #000 calc(100% - ${edge.bottom ? 48 : 0}px), transparent 100%)`;

  const label = kind === "admin" ? "Admin" : "Portal";
  const initial = (name || email).trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-[100svh] bg-[rgb(var(--sunken))] text-fg lg:p-3">
      <div className="mx-auto flex min-h-[100svh] max-w-[1680px] bg-bg lg:min-h-[calc(100svh-24px)] lg:rounded-[28px] lg:border lg:border-line">
        {/* rail: icons at lg, icons + labels from xl */}
        <aside className="hidden w-[84px] shrink-0 border-r border-line lg:block xl:w-[248px]">
          <div className="sticky top-3 flex h-[calc(100svh-24px)] flex-col py-5">
            <Link href={root} aria-label={`${label} overview`} className="mx-auto mb-6 flex h-11 items-center gap-3 xl:mx-6">
              <LogoIcon className="h-8 w-auto" />
              <span className="hidden text-[15px] font-semibold xl:inline">{kind === "admin" ? "Studio admin" : "Client portal"}</span>
            </Link>
            <nav
              ref={rail}
              aria-label={label}
              data-lenis-prevent
              className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4"
              style={{ maskImage: fade, WebkitMaskImage: fade }}
            >
              <NavList nav={nav} on={on} compact />
            </nav>
            <form action={signOut} className="mx-4 border-t border-line pt-3">
              <button
                type="submit"
                title="Sign out"
                className="flex min-h-[44px] w-full items-center justify-center gap-3 rounded-[16px] text-sm text-muted hover:bg-raised hover:text-fg xl:justify-start xl:px-3"
              >
                <LogOut size={18} aria-hidden="true" />
                <span className="sr-only xl:not-sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex min-h-[64px] items-center gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur-md sm:px-5 lg:min-h-[76px] lg:rounded-tr-[28px] lg:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:bg-raised lg:hidden"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <h1 className="min-w-0 truncate text-[clamp(20px,2.2vw,30px)] font-medium tracking-[-0.03em]">{title}</h1>
            <JumpTo items={items} className="mx-auto hidden w-full max-w-[400px] md:flex" />
            <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
              <ThemeSwitch className="hidden sm:inline-flex" />
              <span className="flex items-center gap-3 rounded-full border border-line py-1 pl-1 pr-1 xl:pr-4">
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center rounded-full bg-[rgb(var(--accent))] text-sm font-semibold text-[rgb(var(--ink))]"
                >
                  {initial}
                </span>
                <span className="hidden max-w-[180px] flex-col leading-tight xl:flex">
                  <span className="truncate text-sm font-medium">{name || "Your account"}</span>
                  <span className="truncate text-xs text-muted" title={email}>
                    {email}
                  </span>
                </span>
                <span className="sr-only">
                  Signed in as {email}, {role}
                </span>
              </span>
            </div>
          </header>
          <main id="main" className="flex-1 p-3 sm:p-5 lg:p-6">
            <div key={path} className="dash-in">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* phones and tablets: the rail as a drawer */}
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          <div
            ref={drawer}
            role="dialog"
            aria-modal="true"
            aria-label={`${label} menu`}
            data-lenis-prevent
            className="drawer-in absolute inset-y-0 left-0 flex w-[min(340px,88vw)] flex-col overflow-y-auto overscroll-contain bg-bg px-4 pb-6 pt-4"
          >
            <div className="mb-5 flex items-center justify-between">
              <Link href={root} className="flex items-center gap-3">
                <LogoIcon className="h-8 w-auto" />
                <span className="text-[15px] font-semibold">{kind === "admin" ? "Studio admin" : "Client portal"}</span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid h-11 w-11 place-items-center rounded-full border border-line hover:bg-raised"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <JumpTo items={items} className="mb-5 flex" />
            <nav aria-label={label}>
              <NavList nav={nav} on={on} />
            </nav>
            <div className="mt-auto flex flex-col gap-4 border-t border-line pt-5">
              <ThemeSwitch labels className="self-start" />
              <p className="truncate text-sm text-muted">{email}</p>
              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line px-5 text-sm font-medium hover:bg-raised"
                >
                  <LogOut size={16} aria-hidden="true" /> Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Grouped links. `compact`: the lg rail, where only the icon shows until xl (the name stays for screen readers). */
function NavList({ nav, on, compact = false }: { nav: NavGroup[]; on: (href: string) => boolean; compact?: boolean }) {
  return nav.map((g) => (
    <div key={g.group} className={`mb-5 ${compact ? "[@media(max-height:900px)]:mb-3" : ""}`}>
      <p
        className={`mb-2 px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted ${compact ? "hidden xl:block [@media(max-height:900px)]:mb-1" : ""}`}
      >
        {g.group}
      </p>
      <ul className={`flex flex-col gap-1 ${compact ? "items-center xl:items-stretch" : ""}`}>
        {g.items.map(([text, href, Icon]) => {
          const active = on(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                title={compact ? text : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-[16px] text-sm transition-colors duration-200 ${compact ? "w-11 justify-center xl:w-auto xl:justify-start xl:px-3 [@media(max-height:900px)]:min-h-[38px]" : "px-3"} ${active ? "bg-fg font-medium text-bg" : "text-muted hover:bg-raised hover:text-fg"}`}
              >
                <Icon size={18} aria-hidden="true" className="shrink-0" />
                <span className={compact ? "sr-only xl:not-sr-only xl:truncate" : ""}>{text}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}

/** Go to any page of the panel by name: suggestions from the menu; Ctrl/⌘ K focuses it. */
function JumpTo({ items, className = "" }: { items: NavGroup["items"]; className?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [miss, setMiss] = useState(false);
  const id = `jump-${className.includes("md:flex") ? "bar" : "menu"}`;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && input.current?.offsetParent) {
        e.preventDefault();
        input.current.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form
      role="search"
      className={`relative items-center ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const q = input.current?.value.trim().toLowerCase() ?? "";
        const hit = items.find(([t]) => t.toLowerCase() === q) ?? items.find(([t]) => t.toLowerCase().includes(q));
        setMiss(!hit);
        if (hit && input.current) {
          input.current.value = "";
          router.push(hit[1]);
        }
      }}
    >
      <label htmlFor={id} className="sr-only">
        Go to a page
      </label>
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 text-muted" />
      <input
        ref={input}
        id={id}
        list={`${id}-list`}
        placeholder="Search pages"
        autoComplete="off"
        aria-invalid={miss || undefined}
        aria-describedby={miss ? `${id}-miss` : undefined}
        onChange={() => setMiss(false)}
        className="min-h-[44px] w-full rounded-full border border-line bg-[rgb(var(--input))] pl-11 pr-16 text-sm placeholder:text-[rgb(var(--placeholder))] focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--focus))]"
      />
      <kbd
        aria-hidden="true"
        className="pointer-events-none absolute right-3 hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[11px] text-muted md:inline"
      >
        Ctrl K
      </kbd>
      <datalist id={`${id}-list`}>
        {items.map(([t, href]) => (
          <option key={href} value={t} />
        ))}
      </datalist>
      {miss && (
        <span id={`${id}-miss`} role="status" className="absolute left-4 top-full mt-1 text-xs text-danger">
          No page by that name.
        </span>
      )}
    </form>
  );
}
