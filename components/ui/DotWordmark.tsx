"use client";
import { useEffect, useRef } from "react";
import { prefersReduced } from "@/lib/motion";

/**
 * "gravityy" drawn as a grid of dots on a canvas. Under the pointer the dots turn the brand green and are pushed
 * outwards, then spring back. Animates only while something is moving and the canvas is on screen; under reduced
 * motion it is drawn once and stays still. Decorative (aria-hidden).
 */
export default function DotWordmark({ text = "gravityy" }: { text?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    type Dot = { x: number; y: number; ox: number; oy: number; vx: number; vy: number; g: number };
    let dots: Dot[] = [];
    let gap = 8;
    let r = 3;
    let frame = 0;
    let visible = false;
    let dirty = true; // needs a layout; done only once the footer is near the screen (it cost ~0.8s on page load)
    const ptr = { x: -9999, y: -9999 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const still = prefersReduced();
    const fam = getComputedStyle(document.body).fontFamily;

    const layout = () => {
      const w = cv.clientWidth;
      if (!w) return; // hidden (display:none): nothing to draw yet
      gap = Math.max(5, Math.round(w / 150));
      r = gap * 0.38;
      // size the word to the width first, then make the canvas exactly as tall as its ink (no empty band above)
      const off = document.createElement("canvas");
      off.width = w;
      off.height = 1;
      let o = off.getContext("2d")!;
      const base = w * 0.25;
      o.font = `700 ${base}px ${fam}`;
      const size = base * Math.min(1, (w * 0.96) / o.measureText(text).width);
      o.font = `700 ${size}px ${fam}`;
      const m = o.measureText(text);
      const h = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + gap * 2);
      cv.style.height = `${h}px`;
      cv.width = w * dpr;
      cv.height = h * dpr;
      // rasterise the word once, offscreen, then keep one dot per inked grid cell
      off.height = h; // resizing resets the context
      o = off.getContext("2d")!;
      o.font = `700 ${size}px ${fam}`;
      o.textAlign = "center";
      o.textBaseline = "alphabetic";
      o.fillText(text, w / 2, gap + m.actualBoundingBoxAscent);
      const px = o.getImageData(0, 0, w, h).data;
      dots = [];
      for (let y = gap / 2; y < h; y += gap)
        for (let x = gap / 2; x < w; x += gap) if (px[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) dots.push({ x, y, ox: x, oy: y, vx: 0, vy: 0, g: 0 });
      dirty = false;
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const d of dots) {
        ctx.fillStyle = d.g > 0.02 ? `rgb(${255 - 77 * d.g},${255 - 6 * d.g},${255 - 238 * d.g})` : "rgb(235,235,235)";
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      frame = 0;
      const R = gap * 9;
      let moving = false;
      for (const d of dots) {
        const dx = d.ox - ptr.x;
        const dy = d.oy - ptr.y;
        const dist = Math.hypot(dx, dy);
        const near = dist < R ? 1 - dist / R : 0;
        // push away from the pointer, spring back home, damp
        d.vx += (dx / (dist || 1)) * near * 2.2 + (d.ox - d.x) * 0.08;
        d.vy += (dy / (dist || 1)) * near * 2.2 + (d.oy - d.y) * 0.08;
        d.vx *= 0.82;
        d.vy *= 0.82;
        d.x += d.vx;
        d.y += d.vy;
        d.g += (Math.min(1, near * 2) - d.g) * 0.15;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.05 || d.g > 0.02) moving = true;
      }
      draw();
      if (moving && visible) frame = requestAnimationFrame(tick);
    };
    const kick = () => (frame ||= requestAnimationFrame(tick));

    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      ptr.x = e.clientX - b.left;
      ptr.y = e.clientY - b.top;
      kick();
    };
    const leave = () => {
      ptr.x = ptr.y = -9999;
      kick();
    };

    const relayout = () => {
      dirty = true;
      if (visible) layout();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && dirty) layout();
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(cv);
    const ro = new ResizeObserver(relayout);
    ro.observe(cv);
    document.fonts?.ready.then(relayout);
    if (!still) {
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
    };
  }, [text]);

  return <canvas ref={ref} aria-hidden="true" className="block w-full touch-pan-y" />;
}
