"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { prefersReduced } from "@/lib/motion";

type Props = { sources: { src: string; type: string }[]; poster?: string; label: string };

/**
 * An inset, rounded video band that opens to full-bleed as it scrolls through (data-expand-video, clip-path only).
 * Always muted; it plays only while on screen, never under reduced motion or Save-Data, and has a pause control.
 */
export default function ExpandVideo({ sources, poster, label }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (prefersReduced() || conn?.saveData) return setPaused(true);
    setAllowed(true);
  }, []);
  useEffect(() => {
    const v = video.current;
    if (!v || !allowed) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !paused ? void v.play().catch(() => {}) : v.pause()), { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [allowed, paused]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      setPaused(false);
      setAllowed(true);
      void v.play().catch(() => {});
    } else {
      setPaused(true);
      v.pause();
    }
  };

  return (
    <section data-theme="light" aria-label={label} className="pb-section">
      <div data-expand-video className="relative mx-auto aspect-[16/9] max-h-[90svh] w-full overflow-hidden bg-[rgb(var(--black))] [clip-path:inset(0%_4%_0%_4%_round_30px)]">
        <video ref={video} muted loop playsInline preload="metadata" poster={poster} aria-label={label} className="absolute inset-0 h-full w-full object-cover">
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} />
          ))}
        </video>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          aria-label={paused ? "Play video" : "Pause video"}
          className="absolute bottom-6 left-[calc(4%+24px)] grid h-11 w-11 place-items-center rounded-full bg-white text-[rgb(var(--ink))] transition-transform hover:scale-105"
        >
          {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
