/**
 * Latent: one field of particles re-forms into a shape per section ("scene").
 * This module is the geometry only — pure functions that write target
 * positions and colours into typed arrays — so it can be tested without a
 * canvas. The renderer lives in components/latent/particle-field.tsx.
 */

export type Scene = "hero" | "claims" | "now" | "work" | "career" | "activity" | "contact" | "ambient";

/** Colour slots. Index into PALETTE. */
export const TONE = { ink: 0, build: 1, deploy: 2, break: 3, dust: 4, white: 5 } as const;
export type Tone = (typeof TONE)[keyof typeof TONE];

export const PALETTE = [
  "rgba(206,216,255,0.85)", // ink
  "#7ea6ff", // build
  "#ffcf6b", // deploy
  "#ff5d73", // break
  "rgba(90,104,150,0.55)", // dust
  "#ffffff", // white
] as const;

/** The three claims each own a signal colour. */
export const CLAIM_TONES = [TONE.build, TONE.deploy, TONE.break] as const;

/** Security work glows red, AI work blue, everything else amber. */
export function projectTone(category: string): Tone {
  if (/secur/i.test(category)) return TONE.break;
  if (/\bai\b|agent|llm|rag/i.test(category)) return TONE.build;
  return TONE.deploy;
}

export type Targets = { tx: Float32Array; ty: Float32Array; col: Uint8Array };

export type SceneInput = {
  width: number;
  height: number;
  /** Pixels covered by the name, sampled from text drawn in the display font. */
  textPoints: ArrayLike<number>;
  /** Index of the highlighted project in the work scene. */
  active: number;
  /** One tone per project, in display order. */
  projectTones: readonly Tone[];
  /** Number of roles in the career river. */
  jobCount: number;
  /** GitHub contribution levels 0–4, one per day, oldest first, weeks of 7. */
  levels: readonly number[];
  random?: () => number;
};

/** Below this width every scene switches to its stacked, single-column layout. */
export const NARROW = 760;

const TAU = Math.PI * 2;

export function layoutScene(scene: Scene, input: SceneInput, out: Targets) {
  const { width: W, height: H } = input;
  const rand = input.random ?? Math.random;
  const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;
  const { tx, ty, col } = out;
  const N = tx.length;
  const narrow = W < NARROW;
  const m = Math.min(W, H);

  const dust = (i: number) => {
    tx[i] = rand() * W;
    ty[i] = rand() * H;
    col[i] = TONE.dust;
  };

  switch (scene) {
    case "hero": {
      // The name, with one particle in eleven left as background dust.
      const pts = input.textPoints;
      const count = Math.floor(pts.length / 2);
      for (let i = 0; i < N; i++) {
        if (!count || i % 11 === 0) {
          dust(i);
          continue;
        }
        const p = Math.floor(rand() * count) * 2;
        tx[i] = pts[p] + gauss() * 1.2;
        ty[i] = pts[p + 1] + gauss() * 1.2;
        col[i] = i % 23 === 0 ? TONE.build : i % 29 === 0 ? TONE.break : TONE.ink;
      }
      return;
    }

    case "claims": {
      // Three clusters, one per claim, above the three columns of copy.
      const centres = narrow
        ? [[0.2, 0.52], [0.5, 0.52], [0.8, 0.52]]
        : [[0.2, 0.5], [0.5, 0.5], [0.8, 0.5]];
      for (let i = 0; i < N; i++) {
        if (i % 9 === 0) {
          dust(i);
          continue;
        }
        const k = i % 3;
        const r = m * (narrow ? 0.12 : 0.13) * Math.sqrt(rand());
        const a = rand() * TAU;
        tx[i] = centres[k][0] * W + Math.cos(a) * r * 1.15;
        ty[i] = centres[k][1] * H + Math.sin(a) * r;
        col[i] = CLAIM_TONES[k];
      }
      return;
    }

    case "now": {
      // An orbit: seven loops of an ellipse, coloured by thirds.
      const cx = narrow ? W * 0.5 : W * 0.7;
      const cy = narrow ? H * 0.28 : H * 0.5;
      const rx = narrow ? W * 0.4 : W * 0.2;
      const ry = narrow ? H * 0.17 : H * 0.32;
      for (let i = 0; i < N; i++) {
        if (i % 6 === 0) {
          dust(i);
          continue;
        }
        const a = (i / N) * TAU * 7;
        const band = gauss() * 14;
        tx[i] = cx + Math.cos(a) * (rx + band);
        ty[i] = cy + Math.sin(a) * (ry + band * 0.7);
        col[i] = CLAIM_TONES[Math.floor((a % TAU) / (TAU / 3)) % 3];
      }
      return;
    }

    case "work": {
      // One cluster per project on a circle; the active one moves inward,
      // grows and lights up in its category's colour.
      const n = Math.max(1, input.projectTones.length);
      const cx = narrow ? W * 0.5 : W * 0.55;
      const cy = narrow ? H * 0.22 : H * 0.52;
      const R = m * (narrow ? 0.28 : 0.27);
      for (let i = 0; i < N; i++) {
        if (i % 7 === 0) {
          dust(i);
          continue;
        }
        const k = i % n;
        const on = k === input.active;
        const ang = (k / n) * TAU - Math.PI / 2;
        const r = m * (on ? 0.1 : 0.045) * Math.sqrt(rand());
        const a = rand() * TAU;
        const reach = R * (on ? 0.55 : 1);
        tx[i] = cx + Math.cos(ang) * reach + Math.cos(a) * r;
        ty[i] = cy + Math.sin(ang) * reach + Math.sin(a) * r;
        col[i] = on ? (i % 5 === 0 ? TONE.white : (input.projectTones[k] ?? TONE.build)) : TONE.dust;
      }
      return;
    }

    case "career": {
      // A vertical river with one knot per role; the current role is red.
      const n = Math.max(1, input.jobCount);
      const x0 = narrow ? W * 0.08 : W * 0.2;
      const bend = (y: number) => x0 + Math.sin(y * 0.012) * 40;
      for (let i = 0; i < N; i++) {
        if (i % 8 === 0) {
          dust(i);
          continue;
        }
        if (i % 3 === 0) {
          const k = i % n;
          const y = H * (0.12 + (k / Math.max(1, n - 1)) * 0.76);
          const r = (narrow ? 16 : 34) * Math.sqrt(rand());
          const a = rand() * TAU;
          tx[i] = bend(y) + Math.cos(a) * r;
          ty[i] = y + Math.sin(a) * r;
          col[i] = k === 0 ? TONE.break : k < 3 ? TONE.build : TONE.deploy;
        } else {
          const y = rand() * H;
          tx[i] = bend(y) + gauss() * (narrow ? 8 : 18);
          ty[i] = y;
          col[i] = TONE.ink;
        }
      }
      return;
    }

    case "activity": {
      // The GitHub calendar, each day a clump whose size is its level;
      // the build ramp, busiest days burning white.
      const L = input.levels;
      const weeks = Math.ceil(L.length / 7) || 26;
      const gx = narrow ? W * 0.08 : W * 0.54;
      const gw = narrow ? W * 0.84 : W * 0.4;
      const gy = narrow ? H * 0.12 : H * 0.3;
      const cell = gw / weeks;
      const slots: number[] = [];
      for (let d = 0; d < L.length; d++) {
        const level = L[d];
        const cx = gx + Math.floor(d / 7) * cell + cell / 2;
        const cy = gy + (d % 7) * cell + cell / 2;
        const reps = level === 0 ? 1 : level * 6;
        for (let r = 0; r < reps; r++) slots.push(cx, cy, level);
      }
      const count = slots.length / 3;
      for (let i = 0; i < N; i++) {
        if (!count || i >= count * 2) {
          dust(i);
          continue;
        }
        const s = (i % count) * 3;
        const level = slots[s + 2];
        tx[i] = slots[s] + gauss() * cell * 0.18;
        ty[i] = slots[s + 1] + gauss() * cell * 0.18;
        col[i] = level === 0 ? TONE.dust : level >= 3 ? TONE.white : TONE.build;
      }
      return;
    }

    case "contact": {
      // A ring around the closing line.
      const R = m * (narrow ? 0.42 : 0.36);
      for (let i = 0; i < N; i++) {
        if (i % 10 === 0) {
          dust(i);
          continue;
        }
        const a = rand() * TAU;
        const r = R + gauss() * 10;
        tx[i] = W / 2 + Math.cos(a) * r * (narrow ? 1 : 1.25);
        ty[i] = H / 2 + Math.sin(a) * r;
        col[i] = i % 4 === 0 ? TONE.break : TONE.ink;
      }
      return;
    }

    case "ambient": {
      // Inner pages: a quiet starfield with a few signal-coloured particles.
      for (let i = 0; i < N; i++) {
        dust(i);
        if (i % 17 === 0) col[i] = CLAIM_TONES[i % 3];
        else if (i % 5 === 0) col[i] = TONE.ink;
      }
      return;
    }
  }
}
