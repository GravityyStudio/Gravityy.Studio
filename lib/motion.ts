// Central motion config. Every duration/ease in the app comes from here.
export const MOTION = {
  ease: { out: "power3.out", inOut: "power2.inOut", expo: "expo.out" },
  dur: {
    heroLine: 0.8,
    heading: 0.9,
    card: 0.8,
    count: 0.8,
    analytics: 1.0,
    carousel: 0.5,
    tab: 0.3,
    faq: 0.4,
    button: 0.2,
    funnelBar: 0.7,
  },
  stagger: { hero: 0.12, lines: 0.08, cards: 0.08, funnel: 0.1 },
} as const;

/** Framer Motion transition for UI state (menu, modals). */
export const FM = {
  panel: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
};

export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 1024px)";

export function prefersReduced() {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_QUERY).matches;
}

// Motion layer (agency-motion-design, references/motion-recipes.md): declarative data attributes, each recipe a
// function. Everything animates transform, opacity or clip-path only. Content is visible without JS: elements start
// hidden only under html.js-motion, which the head script sets before paint when motion is allowed.
//
//   data-reveal          fade up once at 85% of the viewport
//   data-split="scroll"  lines rise from their masks as the element enters (data-split="chars": letters type in)
//   data-fill            words fill from 20% to 100% opacity, scrubbed with the scroll
//   data-stagger         a grid's children rise in at 80ms; images settle from 1.08 to 1 while scrolling past
//   data-expand-video    an inset rounded frame opens to full-bleed, scrubbed
//   data-count="11"      counts up once (the final value stays in the HTML; data-suffix appends "+", "%"…)
//   data-drift="-8"      drifts sideways by that many % of its width while it scrolls past (the hero's strip)
//   data-split="chars"   types in letter by letter once it enters (a caret blinks after it while typing)
//   data-rise            work folders: the screens inside rise out of the folder as the card scrolls into view
//   data-grow            a small rounded tile grows into the full card as it scrolls in; [data-grow-blur] siblings
//                        (the closing wordmark) blur and fade as it covers them
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const reduced = prefersReduced;

const all = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => Array.from(root.querySelectorAll<T & HTMLElement>(sel));

function reveals(root: ParentNode) {
  all(root, "[data-reveal]").forEach((el) =>
    gsap.fromTo(el, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } }),
  );
  all(root, "[data-stagger]").forEach((grid) => {
    gsap.fromTo(
      grid.children,
      { y: 48, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: grid, start: "top 85%", once: true } },
    );
    all(grid, "img").forEach((img) =>
      gsap.fromTo(img, { scale: 1.08 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } }),
    );
  });
}

/** Splitting text is costly layout work, so each element is split only as it nears the viewport, not all on load. */
// The tweens are built later, in a callback, so they're added to `ctx` for initMotion's cleanup to revert.
const onApproach = (ctx: gsap.Context, el: HTMLElement, fn: () => void) =>
  ScrollTrigger.create({ trigger: el, start: "top bottom+=300", once: true, onEnter: () => ctx.add(fn) });

function splits(root: ParentNode, splitters: SplitType[], ctx: gsap.Context) {
  all(root, "[data-split]").forEach((el) => {
    if (el.dataset.split === "chars") {
      onApproach(ctx, el, () => {
        const s = new SplitType(el, { types: "words,chars" });
        splitters.push(s);
        gsap.from(s.chars, {
          opacity: 0,
          duration: 0.01,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
          onStart: () => el.classList.add("is-typing"),
          onComplete: () => el.classList.remove("is-typing"),
        });
      });
      return;
    }
    onApproach(ctx, el, () => {
      const s = new SplitType(el, { types: "lines" });
      splitters.push(s);
      (s.lines ?? []).forEach((line) => {
        const mask = document.createElement("span");
        mask.className = "line-mask";
        line.parentNode?.insertBefore(mask, line);
        mask.appendChild(line);
      });
      gsap.from(s.lines, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
    });
  });
}

// Words start at 45%: dimmer fails text contrast (WCAG 3:1 for large text) before the scroll fills them in.
function wordFill(root: ParentNode, splitters: SplitType[], ctx: gsap.Context) {
  all(root, "[data-fill]").forEach((el) =>
    onApproach(ctx, el, () => {
      const s = new SplitType(el, { types: "words" });
      splitters.push(s);
      gsap.fromTo(
        s.words,
        { opacity: 0.45 },
        { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } },
      );
    }),
  );
}

function drift(root: ParentNode) {
  all(root, "[data-drift]").forEach((el) =>
    gsap.fromTo(
      el,
      { xPercent: 0 },
      { xPercent: parseFloat(el.dataset.drift ?? "-8"), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
    ),
  );
}

function expandVideo(root: ParentNode) {
  all(root, "[data-expand-video]").forEach((wrap) =>
    gsap.fromTo(
      wrap,
      { clipPath: "inset(0% 4% 0% 4% round 30px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: wrap, start: "top 85%", end: "top 15%", scrub: true } },
    ),
  );
}

function rise(root: ParentNode) {
  all(root, "[data-rise]").forEach((card) => {
    const imgs = all(card, "[data-rise-img]");
    gsap.fromTo(
      imgs,
      { yPercent: 70, rotate: 0 },
      {
        yPercent: 0,
        rotate: (i: number) => parseFloat(imgs[i].dataset.riseImg || "0"),
        ease: "none",
        stagger: 0.05,
        scrollTrigger: { trigger: card, start: "top 95%", end: "top 40%", scrub: true },
      },
    );
  });
}

function grow(root: ParentNode) {
  all(root, "[data-grow]").forEach((card) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 95%", end: "top 25%", scrub: true } });
    tl.fromTo(card, { clipPath: "inset(0% 34% 55% 34% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)", ease: "none" });
    const blur = card.parentElement ? all(card.parentElement, "[data-grow-blur]") : [];
    if (blur.length) tl.fromTo(blur, { filter: "blur(0px)", opacity: 1 }, { filter: "blur(8px)", opacity: 0.35, ease: "none" }, 0.35);
  });
}

function counters(root: ParentNode) {
  all(root, "[data-count]").forEach((el) => {
    const end = parseFloat(el.dataset.count ?? "0");
    const suffix = el.dataset.suffix ?? "";
    if (reduced() || !Number.isFinite(end)) return; // the HTML already holds the final value
    const o = { v: 0 };
    gsap.to(o, {
      v: end,
      duration: 1.6,
      ease: "power2.out",
      snap: { v: 1 },
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
      onStart: () => (el.textContent = `0${suffix}`),
      onUpdate: () => (el.textContent = `${Math.round(o.v)}${suffix}`),
    });
  });
}

/**
 * Builds every trigger inside `root`. Call it inside useGSAP (which reverts the tweens and triggers on unmount);
 * the returned function puts the split text back. Under reduced motion nothing is built: everything is already in
 * its final state.
 */
export function initMotion(root: ParentNode): () => void {
  (window as Window & { __motion?: boolean }).__motion = true;
  if (reduced()) {
    document.documentElement.classList.remove("js-motion");
    return () => {};
  }
  const splitters: SplitType[] = [];
  reveals(root);
  const lazy = gsap.context(() => {});
  splits(root, splitters, lazy);
  wordFill(root, splitters, lazy);
  expandVideo(root);
  drift(root);
  rise(root);
  grow(root);
  counters(root);
  // measure again once fonts and images have settled (one refresh: each one forces a full layout)
  const onLoad = () => ScrollTrigger.refresh();
  window.addEventListener("load", onLoad, { once: true });
  return () => {
    window.removeEventListener("load", onLoad);
    lazy.revert();
    splitters.forEach((s) => s.revert());
  };
}
