"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";

type Choice = "granted" | "denied" | null;
const KEY = "cookie-consent";

/** Google Analytics loads only after the visitor accepts. The footer's "Cookie settings" link (#cookie-settings) reopens the banner. */
export default function CookieConsent({ ga }: { ga?: string }) {
  const [choice, setChoice] = useState<Choice>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY) as Choice;
    setChoice(saved);
    setOpen(!saved);
    const reopen = () => {
      if (location.hash !== "#cookie-settings") return;
      history.replaceState(null, "", location.pathname + location.search);
      setOpen(true);
    };
    reopen();
    window.addEventListener("hashchange", reopen);
    return () => window.removeEventListener("hashchange", reopen);
  }, []);

  const decide = (next: "granted" | "denied") => {
    localStorage.setItem(KEY, next);
    setOpen(false);
    if (choice === "granted" && next === "denied") {
      // GA is already running on this page: drop its cookies and reload without it.
      for (const c of document.cookie.split(";")) {
        const name = c.split("=")[0].trim();
        if (name.startsWith("_ga")) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
      }
      location.reload();
      return;
    }
    setChoice(next);
  };

  if (!ga) return null;
  return (
    <>
      {choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
      {open && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Cookie consent"
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-[560px] rounded-2xl border border-line bg-surface p-4 text-[14px] text-fg shadow-[0_12px_40px_rgb(0_0_0/0.25)] sm:p-5"
        >
          <p className="text-muted">
            We use Google Analytics cookies to see which pages help visitors. They load only if you accept.{" "}
            <Link href="/privacy" className="underline hover:text-fg">
              Privacy Policy
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => decide("granted")}>
              Accept
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => decide("denied")}>
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}
