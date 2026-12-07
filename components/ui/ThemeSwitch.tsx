"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { useThemeMode, type ModePref } from "@/hooks/useThemeMode";

const OPTIONS: { value: ModePref; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

/**
 * Light / Dark / System as a three-button segmented pill (a radio group: arrow keys move, the choice is pressed).
 * `labels` shows the words beside the icons (the phone menu); the header shows icons only, named for screen readers.
 */
export default function ThemeSwitch({ labels = false, className = "" }: { labels?: boolean; className?: string }) {
  const { pref, set } = useThemeMode();
  const move = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = OPTIONS[(i + d + OPTIONS.length) % OPTIONS.length];
    set(next.value);
    (e.currentTarget.parentElement?.children[OPTIONS.indexOf(next)] as HTMLElement | undefined)?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Colour theme" className={`inline-flex items-center gap-0.5 rounded-pill bg-[color-mix(in_srgb,currentColor_10%,transparent)] p-1 ${className}`}>
      {OPTIONS.map(({ value, label, Icon }, i) => {
        const on = pref === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={labels ? undefined : `${label} theme`}
            title={labels ? undefined : `${label} theme`}
            tabIndex={on ? 0 : -1}
            onClick={() => set(value)}
            onKeyDown={(e) => move(e, i)}
            className={`inline-flex min-w-[36px] items-center justify-center gap-2 rounded-pill text-[14px] font-medium transition-colors duration-200 ${labels ? "min-h-[44px] px-4" : "min-h-[36px] px-2"} ${on ? "bg-[rgb(var(--accent))] text-[rgb(var(--ink))]" : "hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)]"}`}
          >
            <Icon size={16} aria-hidden="true" />
            {labels && label}
          </button>
        );
      })}
    </div>
  );
}
