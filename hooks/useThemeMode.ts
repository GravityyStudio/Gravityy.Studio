"use client";
import { useCallback, useEffect, useState } from "react";
import { THEME_KEY } from "@/lib/theme";

export type ModePref = "light" | "dark" | "system";
const EVENT = "theme-mode";
const dark = () => matchMedia("(prefers-color-scheme: dark)").matches;

/** Applies a choice to <html data-mode> (the same rule as THEME_SCRIPT, which runs before first paint). */
function apply(pref: ModePref) {
  const d = document.documentElement;
  d.dataset.modePref = pref;
  d.dataset.mode = pref === "dark" || (pref === "system" && dark()) ? "dark" : "light";
}

/**
 * The visitor's colour mode: Light, Dark or System (follows the OS, live). Saved in localStorage; every component
 * using the hook (header switch, phone menu, header colours) stays in sync through one window event.
 */
export function useThemeMode() {
  const [pref, setPref] = useState<ModePref>("system");
  const [resolved, setResolved] = useState<"light" | "dark">("light");

  useEffect(() => {
    const read = () => {
      const d = document.documentElement;
      setPref((d.dataset.modePref as ModePref) || "system");
      setResolved(d.dataset.mode === "dark" ? "dark" : "light");
    };
    read();
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onOs = () => {
      if ((document.documentElement.dataset.modePref || "system") === "system") {
        apply("system");
        window.dispatchEvent(new Event(EVENT));
      }
    };
    window.addEventListener(EVENT, read);
    mq.addEventListener("change", onOs);
    return () => (window.removeEventListener(EVENT, read), mq.removeEventListener("change", onOs));
  }, []);

  const set = useCallback((next: ModePref) => {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    apply(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { pref, resolved, set };
}
