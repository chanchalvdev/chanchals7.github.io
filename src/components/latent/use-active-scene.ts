"use client";

import { useEffect, useState } from "react";
import type { Scene } from "@/lib/latent/scenes";

/**
 * The scene is whichever `[data-scene]` section crosses the middle of the
 * viewport. Checked at most once per frame while scrolling.
 */
export function useActiveScene(initial: Scene = "hero") {
  const [scene, setScene] = useState<Scene>(initial);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const mid = innerHeight * 0.5;
      for (const el of document.querySelectorAll<HTMLElement>("[data-scene]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          setScene(el.dataset.scene as Scene);
          return;
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    check();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  return scene;
}
