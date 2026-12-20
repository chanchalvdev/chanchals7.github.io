import { describe, expect, it } from "vitest";
import { layoutScene, PALETTE, projectTone, TONE, type Scene, type SceneInput, type Targets } from "@/lib/latent/scenes";

function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function targets(n: number): Targets {
  return { tx: new Float32Array(n), ty: new Float32Array(n), col: new Uint8Array(n) };
}

const base: SceneInput = {
  width: 1440,
  height: 900,
  // A small block of "text" pixels in the middle of the screen.
  textPoints: Array.from({ length: 200 }, (_, i) => (i % 2 === 0 ? 600 + (i % 40) : 400 + (i % 30))),
  active: 0,
  projectTones: [TONE.break, TONE.break, TONE.break, TONE.build, TONE.deploy, TONE.deploy],
  jobCount: 6,
  levels: Array.from({ length: 182 }, (_, i) => i % 5),
  random: seeded(),
};

const scenes: Scene[] = ["hero", "claims", "now", "work", "career", "activity", "contact", "ambient"];

describe("layoutScene", () => {
  it.each(scenes)("%s: every particle gets a finite target and a valid colour", (scene) => {
    const out = targets(2000);
    layoutScene(scene, { ...base, random: seeded() }, out);
    for (let i = 0; i < out.tx.length; i++) {
      expect(Number.isFinite(out.tx[i])).toBe(true);
      expect(Number.isFinite(out.ty[i])).toBe(true);
      expect(out.col[i]).toBeLessThan(PALETTE.length);
    }
  });

  it.each(scenes)("%s: targets stay near the viewport", (scene) => {
    const out = targets(2000);
    layoutScene(scene, { ...base, random: seeded() }, out);
    for (let i = 0; i < out.tx.length; i++) {
      expect(out.tx[i]).toBeGreaterThan(-80);
      expect(out.tx[i]).toBeLessThan(base.width + 80);
      expect(out.ty[i]).toBeGreaterThan(-80);
      expect(out.ty[i]).toBeLessThan(base.height + 80);
    }
  });

  it("is deterministic for a given random source", () => {
    const a = targets(500);
    const b = targets(500);
    layoutScene("claims", { ...base, random: seeded(3) }, a);
    layoutScene("claims", { ...base, random: seeded(3) }, b);
    expect(Array.from(a.tx)).toEqual(Array.from(b.tx));
  });

  it("hero: most particles land on the name", () => {
    const out = targets(1100);
    layoutScene("hero", { ...base, random: seeded() }, out);
    const onText = Array.from(out.col).filter((c) => c !== TONE.dust).length;
    expect(onText).toBe(1000); // one in eleven stays dust
  });

  it("hero: falls back to dust when the font has not been sampled", () => {
    const out = targets(300);
    layoutScene("hero", { ...base, textPoints: [], random: seeded() }, out);
    expect(Array.from(out.col).every((c) => c === TONE.dust)).toBe(true);
  });

  it("work: only the active cluster is lit, in its category colour", () => {
    const out = targets(4200);
    layoutScene("work", { ...base, active: 3, random: seeded() }, out);
    const n = base.projectTones.length;
    for (let i = 0; i < out.col.length; i++) {
      if (i % 7 === 0) continue;
      const k = i % n;
      if (k === 3) expect([TONE.build, TONE.white]).toContain(out.col[i]);
      else expect(out.col[i]).toBe(TONE.dust);
    }
  });

  it("activity: busier days get more particles", () => {
    const out = targets(4600);
    const levels = [0, 4, 0, 0, 0, 0, 0];
    layoutScene("activity", { ...base, levels, random: seeded() }, out);
    const lit = Array.from(out.col).filter((c) => c === TONE.white).length;
    const empty = Array.from(out.col).slice(0, 60).filter((c) => c === TONE.dust).length;
    expect(lit).toBeGreaterThan(0);
    expect(empty).toBeGreaterThan(0);
  });

  it("narrow screens keep the claim clusters in one row below the heading", () => {
    const out = targets(900);
    layoutScene("claims", { ...base, width: 390, height: 844, random: seeded() }, out);
    const ys = Array.from(out.ty).filter((_, i) => i % 9 !== 0);
    const mean = ys.reduce((s, y) => s + y, 0) / ys.length;
    expect(Math.abs(mean - 844 * 0.52)).toBeLessThan(15);
  });
});

describe("projectTone", () => {
  it("maps categories to the three signals", () => {
    expect(projectTone("Security")).toBe(TONE.break);
    expect(projectTone("AI")).toBe(TONE.build);
    expect(projectTone("Backend")).toBe(TONE.deploy);
    expect(projectTone("Frontend")).toBe(TONE.deploy);
  });
});

describe("contributionLevels", () => {
  it("prefers GitHub's own level and scales the rest to the busiest day", async () => {
    const { contributionLevels } = await import("@/lib/latent/contributions");
    const day = (count: number, level?: number) => ({ date: "2026-01-01", contributionCount: count, color: "", level });
    const levels = contributionLevels({
      total: 10,
      weeks: [{ contributionDays: [day(0), day(8), day(2), day(5, 1)] }],
    });
    expect(levels).toEqual([0, 4, 1, 1]);
  });

  it("keeps only the most recent weeks", async () => {
    const { contributionLevels } = await import("@/lib/latent/contributions");
    const week = { contributionDays: Array.from({ length: 7 }, () => ({ date: "", contributionCount: 1, color: "", level: 2 })) };
    expect(contributionLevels({ total: 0, weeks: Array(40).fill(week) }, 26)).toHaveLength(182);
  });
});
