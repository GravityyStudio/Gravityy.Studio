export const THEME_KEY = "theme";

/** Inline, render-blocking snippet for <head>: flags JS (entrance pre-states). The site is dark only. */
// Also restores the visitor's theme preset (UtilityChips) before first paint, so there is no flash of the default accent.
// Before first paint: flag JS, and (unless reduced motion) the js-motion gate that lets [data-reveal] elements start
// hidden. If the motion code has not started 4s later, the gate comes off so nothing can stay hidden.
export const THEME_SCRIPT = `var d=document.documentElement;d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('js-motion');setTimeout(function(){if(!window.__motion)d.classList.remove('js-motion')},4000)}`;

type Theme = { accentDark?: string; accentLight?: string; radius?: number };
type Typography = { heroMax?: number; h2Max?: number; heroWeight?: number; h2Weight?: number; tracking?: number };

const rgb = (hex: unknown, fallback: string) =>
  typeof hex === "string" && /^#[0-9a-f]{6}$/i.test(hex) ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ") : fallback;
const num = (v: unknown, min: number, max: number, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback);

/**
 * CMS theme + typography → CSS custom properties (injected in <head>). Every value is validated/clamped, so a bad
 * CMS entry can't inject CSS. Selectors out-rank globals.css (`html:root` > `:root`) regardless of stylesheet order.
 */
export function tokenCss(theme: Theme, t: Typography) {
  const dark = rgb(theme.accentDark, "0 84 249");
  return [
    `html:root,html .theme-dark{--accent:${dark}}`,
    `html:root{--radius-card:${num(theme.radius, 0, 48, 30)}px;--hero-max:${num(t.heroMax, 48, 220, 140)}px;--h2-max:${num(t.h2Max, 32, 120, 72)}px;` +
      `--hero-weight:${Math.round(num(t.heroWeight, 100, 900, 600))};--h2-weight:${Math.round(num(t.h2Weight, 100, 900, 500))};--tracking:${num(t.tracking, -0.1, 0.1, -0.04)}em}`,
  ].join("");
}
