import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// Every colour is a CSS variable (RGB triplet) defined in app/tokens.css. `<alpha-value>` keeps opacity modifiers like `text-fg/60` working.
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  // hover: styles only on devices that can hover (no sticky hover after a tap on touch screens)
  future: { hoverOnlyWhenSupported: true },
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    // brief breakpoints: <820 mobile, 820–1279 tablet (tab), ≥1280 desktop (xl)
    screens: { sm: "640px", md: "768px", tab: "820px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
    extend: {
      colors: {
        bg: v("bg"),
        surface: { DEFAULT: v("surface"), 2: v("surface-2") },
        raised: v("raised"),
        sunken: v("sunken"),
        line: { DEFAULT: v("line"), strong: v("line-strong") },
        fg: v("fg"),
        muted: v("muted"),
        accent: v("accent"),
        hi: v("hi"),
        danger: v("danger"),
        glow: v("glow"),
        soft: v("soft"),
        "on-accent": v("on-accent"),
        // the brief's names
        action: { DEFAULT: v("action"), hover: v("action-hover") },
        focus: v("focus-ring"),
        light: v("surface-muted"),
        "card-light": v("surface-card-light"),
        ink: { DEFAULT: v("text-primary"), 2: v("text-secondary") },
        "line-dark": v("line-dark"),
        "line-light": v("line-light"),
        "input-line": v("input-line"),
        "danger-light": v("danger-light"),
        success: v("success"),
        input: v("input"),
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Funnel Sans", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Funnel Display", "system-ui", "sans-serif"],
        // JetBrains Mono: small labels and code
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        // Text scale from the brief: 11 / 12 / 12.48 / 13 / 14 / 17.66 (base) / 20.32 / 23.84px
        // (named t-* so Tailwind's own text-sm/base/lg used by the admin keep their sizes)
        // nothing meant to be read goes below 13px
        "t-11": "13px",
        "t-12": "13px",
        "t-12.5": "13px",
        "t-13": "13px",
        "t-14": "14px",
        "t-body": ["var(--font-size-base)", "var(--line-height-base)"],
        "t-20": "20.32px",
        "t-24": "23.84px",
        // Max size, weight and tracking are CMS-driven (Site CMS → Typography → CSS vars in app/layout.tsx).
        hero: [
          "clamp(44px, 9vw, var(--hero-max, 112px))",
          { lineHeight: "0.92", letterSpacing: "var(--tracking, -0.035em)", fontWeight: "var(--hero-weight, 500)" },
        ],
        h2: [
          "clamp(34px, 5.2vw, var(--h2-max, 60px))",
          { lineHeight: "1.02", letterSpacing: "var(--tracking, -0.035em)", fontWeight: "var(--h2-weight, 500)" },
        ],
        stat: ["clamp(56px, 7vw, 96px)", { lineHeight: "1", letterSpacing: "-0.04em" }],
      },
      boxShadow: { hairline: "var(--shadow-hairline)", accent: "var(--shadow-accent)", "glow-card": "var(--shadow-glow-card)", panel: "var(--shadow-panel)" },
      transitionTimingFunction: { brand: "var(--ease)" },
      maxWidth: { container: "var(--container)" },
      borderRadius: {
        chip: "var(--r-chip)",
        card: "var(--radius-card, 24px)",
        sm: "var(--r-sm)",
        md: "var(--r-md)",
        lg: "var(--r-lg)",
        xl: "var(--r-xl)",
        "2xl": "var(--r-2xl)",
        pill: "var(--r-pill)",
      },
      // 8pt rhythm: 56px (mobile) → 96px (desktop) per side, so sections sit 112–192px apart.
      // section padding: 64px on phones, 108px from 820px (tokens.css --section-y)
      spacing: { section: "var(--section-y)" },
    },
  },
  plugins: [plugin(({ addVariant }) => addVariant("light", "html.light &"))],
} satisfies Config;
