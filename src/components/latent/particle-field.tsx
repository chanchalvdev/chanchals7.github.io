"use client";

import { useEffect, useRef } from "react";
import { layoutScene, NARROW, PALETTE, type Scene, type Tone } from "@/lib/latent/scenes";
import { useReducedMotion } from "./use-reduced-motion";

type FieldProps = {
  scene: Scene;
  active?: number;
  projectTones?: readonly Tone[];
  jobCount?: number;
  levels?: readonly number[];
  /** Home runs the full field; inner pages a sparse, dimmer one. */
  density?: "full" | "ambient";
};

const EMPTY: readonly never[] = [];

/** Draws the name in the display font off-screen and returns the covered pixels as [x, y, x, y, …]. */
function sampleName(width: number, height: number, family: string) {
  const narrow = width < NARROW;
  const off = document.createElement("canvas");
  off.width = Math.floor(width);
  off.height = Math.floor(height);
  const g = off.getContext("2d", { willReadFrequently: true });
  if (!g || !off.width || !off.height) return [];
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const lines = narrow ? ["CHAN", "CHAL", "VERMA"] : ["CHANCHAL", "VERMA"];
  let size = narrow ? width * 0.27 : width * 0.135;
  g.font = `800 ${size}px ${family}`;
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  size *= Math.min(1, (width * 0.9) / widest);
  // Short viewports: keep the name clear of the hero copy below it.
  size = Math.min(size, height * (narrow ? 0.17 : 0.19));
  g.font = `800 ${size}px ${family}`;
  const lineHeight = size * 0.92;
  const top = height * (narrow ? 0.3 : 0.38) - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((l, i) => g.fillText(l, width / 2, top + i * lineHeight));
  const img = g.getImageData(0, 0, off.width, off.height).data;
  const pts: number[] = [];
  for (let y = 0; y < off.height; y += 2)
    for (let x = 0; x < off.width; x += 2) if (img[(y * off.width + x) * 4 + 3] > 128) pts.push(x, y);
  return pts;
}

/**
 * The Latent particle field: a fixed full-screen canvas whose particles ease
 * towards the current scene's shape and scatter from the pointer. Purely
 * decorative (aria-hidden); every scene's content also exists as text.
 * With reduced motion the particles jump to their targets and the frame is
 * drawn once per change; the loop also pauses while the tab is hidden.
 */
export function ParticleField({
  scene,
  active = 0,
  projectTones = EMPTY,
  jobCount = 0,
  levels = EMPTY,
  density = "full",
}: FieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const props = useRef({ scene, active, projectTones, jobCount, levels });
  props.current = { scene, active, projectTones, jobCount, levels };
  const relayout = useRef<() => void>(() => {});

  useEffect(() => {
    relayout.current();
  }, [scene, active, projectTones, jobCount, levels]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const ambient = density === "ambient";
    const small = matchMedia(`(max-width: ${NARROW}px)`).matches;
    const N = ambient ? (small ? 500 : 1100) : small ? 2600 : 4600;
    const x = new Float32Array(N);
    const y = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);
    const tx = new Float32Array(N);
    const ty = new Float32Array(N);
    const col = new Uint8Array(N);
    const seed = new Float32Array(N);
    const size = new Float32Array(N);
    const pointer = { x: -9999, y: -9999 };
    let W = 0;
    let H = 0;
    let textPoints: number[] = [];
    let raf = 0;
    let t = 0;

    for (let i = 0; i < N; i++) {
      x[i] = Math.random() * innerWidth;
      y[i] = Math.random() * innerHeight;
      seed[i] = Math.random() * 1000;
      size[i] = Math.random() < 0.08 ? 2.2 : Math.random() < 0.5 ? 1.4 : 1;
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = ambient ? 0.7 : 1;
      for (let k = 0; k < PALETTE.length; k++) {
        ctx.fillStyle = PALETTE[k];
        for (let i = 0; i < N; i++) if (col[i] === k) ctx.fillRect(x[i], y[i], size[i], size[i]);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const layout = () => {
      const p = props.current;
      if (p.scene === "hero" && !textPoints.length && W) {
        const family = probeRef.current ? getComputedStyle(probeRef.current).fontFamily : "sans-serif";
        textPoints = sampleName(W, H, family);
      }
      layoutScene(
        p.scene,
        {
          width: W,
          height: H,
          textPoints,
          active: p.active,
          projectTones: p.projectTones,
          jobCount: p.jobCount,
          levels: p.levels,
        },
        { tx, ty, col },
      );
      if (reduce) {
        x.set(tx);
        y.set(ty);
        draw();
      }
    };
    relayout.current = layout;

    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      textPoints = [];
      layout();
    };

    const frame = () => {
      t += 0.016;
      const drift = ambient ? 7 : 2.4;
      for (let i = 0; i < N; i++) {
        const sx = tx[i] + Math.sin(t * 0.7 + seed[i]) * drift;
        const sy = ty[i] + Math.cos(t * 0.6 + seed[i] * 1.3) * drift;
        vx[i] = (vx[i] + (sx - x[i]) * 0.012) * 0.88;
        vy[i] = (vy[i] + (sy - y[i]) * 0.012) * 0.88;
        const dx = x[i] - pointer.x;
        const dy = y[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 12000) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / 110) * 2.6;
          vx[i] += (dx / d) * f;
          vy[i] += (dy / d) * f;
        }
        x[i] += vx[i];
        y[i] += vy[i];
      }
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!reduce && !raf && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };

    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    // The name is sampled from the display font, so redo it once fonts load.
    document.fonts?.ready.then(() => {
      textPoints = [];
      layout();
    });
    resize();
    start();

    return () => {
      stop();
      relayout.current = () => {};
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce, density]);

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <span ref={probeRef} className="invisible absolute font-display" aria-hidden="true">
        .
      </span>
    </>
  );
}
