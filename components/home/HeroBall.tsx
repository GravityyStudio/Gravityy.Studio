"use client";
import { useEffect, useRef, useState } from "react";

/**
 * The hero's one 3D moment: the name says gravity, so a lime ball drops into the frame, squashes on impact and settles
 * (gravity + restitution, a damped spring for the squash). It leans toward the pointer at rest, and the frame or the
 * "Drop it again" button sends it back up. three.js loads after first paint (idle), on desktops with a mouse only, renders
 * only while on screen and stops when the ball is still and the pointer is away. Phones and tablets get the CSS ball,
 * which drops and bounces in CSS (a tap replays it) without downloading three.js; it is also what shows before the
 * scene is ready. Reduced motion keeps the CSS ball still.
 */
export default function HeroBall() {
  const host = useRef<HTMLDivElement>(null);
  const drop = useRef<() => void>(() => {});
  const [live, setLive] = useState(false);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
    const lowMem = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) < 4;
    const gl = document.createElement("canvas").getContext("webgl2");
    if (reduced || !desktop || lowMem || !gl) return;

    let dispose = () => {};
    let cancelled = false;
    const start = async () => {
      const T = await import("three");
      if (cancelled) return;
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().split(/\s+/).map(Number);

      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "absolute inset-0 h-full w-full";
      el.appendChild(renderer.domElement);

      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 3.2, 13);
      camera.lookAt(0, 1.4, 0);

      scene.add(new T.AmbientLight(0xffffff, 0.55));
      const sun = new T.DirectionalLight(0xffffff, 2.4);
      sun.position.set(-4, 9, 6);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.radius = 6;
      Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
      scene.add(sun);

      const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.45 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      const R = 1.25;
      const color = new T.Color(`rgb(${accent[0] ?? 205}, ${accent[1] ?? 251}, ${accent[2] ?? 80})`);
      const ball = new T.Mesh(new T.SphereGeometry(R, 64, 48), new T.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.05 }));
      ball.castShadow = true;
      scene.add(ball);

      // physics state (world units, seconds)
      const G = -32, BOUNCE = 0.56;
      let y = 9, v = 0, squash = 0, squashV = 0;
      let tx = 0, ty = 0;
      const lean = { x: 0, y: 0 };
      let running = false, visible = true, last = 0, frame = 0;

      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        renderer.setSize(width, height, false);
        camera.aspect = width / Math.max(1, height);
        camera.updateProjectionMatrix();
      };
      const settled = () => v === 0 && y === 0 && Math.abs(squash) < 0.002 && Math.abs(squashV) < 0.01 && Math.abs(lean.x - tx) < 0.001 && Math.abs(lean.y - ty) < 0.001;

      const step = (t: number) => {
        const dt = Math.min(0.033, (t - last) / 1000 || 0.016);
        last = t;
        v += G * dt;
        y += v * dt;
        if (y < 0) {
          y = 0;
          if (Math.abs(v) > 2) squashV -= v * 0.045; // the impact feeds the squash spring
          v = -v * BOUNCE;
          if (Math.abs(v) < 1.6) v = 0;
        }
        squashV += (-240 * squash - 13 * squashV) * dt;
        squash += squashV * dt;
        const s = Math.max(-0.3, Math.min(0.3, squash));
        lean.x += (tx - lean.x) * Math.min(1, dt * 4);
        lean.y += (ty - lean.y) * Math.min(1, dt * 4);
        ball.scale.set(1 + s * 0.6, 1 - s, 1 + s * 0.6);
        ball.position.set(lean.x * 1.1, R * (1 - s) + y, 0);
        ball.rotation.set(lean.y * 0.5, lean.x * 0.8, 0);
        camera.position.x = lean.x * -0.6;
        camera.lookAt(0, 1.4, 0);
        renderer.render(scene, camera);
        if (settled() || !visible) {
          running = false;
          return;
        }
        frame = requestAnimationFrame(step);
      };
      const wake = () => {
        if (running || !visible) return;
        running = true;
        last = performance.now();
        frame = requestAnimationFrame(step);
      };
      drop.current = () => {
        y = 9;
        v = 0;
        wake();
      };

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        wake();
      };
      const leave = () => ((tx = 0), (ty = 0), wake());
      const io = new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible) wake();
      });
      const ro = new ResizeObserver(() => (resize(), renderer.render(scene, camera)));

      resize();
      ro.observe(el);
      io.observe(el);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      setLive(true);
      wake();

      dispose = () => {
        cancelAnimationFrame(frame);
        io.disconnect();
        ro.disconnect();
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // After first paint, so the hero text stays the LCP and the main thread is free at load.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 600));
    const id = idle(() => void start(), { timeout: 2500 } as IdleRequestOptions);
    return () => {
      cancelled = true;
      (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
      dispose();
    };
  }, []);

  return (
    <div ref={host} className="absolute inset-0" onClick={() => (live ? drop.current() : setReplay((n) => n + 1))}>
      {/* the CSS ball: phones and tablets, before three.js is ready, and (still) under reduced motion */}
      <span
        key={replay}
        aria-hidden="true"
        className={`ball-drop absolute bottom-[18%] left-1/2 block aspect-square w-[26%] max-w-[180px] -translate-x-1/2 rounded-full bg-accent transition-opacity duration-500 ${live ? "opacity-0" : ""}`}
      />
      {live && (
        <button
          type="button"
          onClick={(e) => (e.stopPropagation(), drop.current())}
          className="absolute left-4 top-4 z-10 inline-flex min-h-[44px] items-center rounded-pill bg-bg px-4 text-[15px] font-semibold text-fg transition-colors hover:bg-raised"
        >
          Drop it again
        </button>
      )}
    </div>
  );
}
