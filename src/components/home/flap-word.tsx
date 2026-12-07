"use client";

import { useEffect, useRef } from "react";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = LOWER.toUpperCase();

/**
 * An amber word that settles into place once, letter by letter, like a
 * split-flap tile. The real word is in the HTML (and read by screen readers);
 * only the decorative copy animates.
 */
export function FlapWord({ children, delay = 0 }: { children: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = children;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;
    const end = target.length * 0.6 + 5;

    const step = () => {
      let out = "";
      for (let i = 0; i < target.length; i++) {
        const c = target[i];
        if (frame >= i * 0.6 + 5 || c === " ") out += c;
        else {
          const set = c === c.toUpperCase() && c !== c.toLowerCase() ? UPPER : LOWER;
          out += set[Math.floor(Math.random() * 26)];
        }
      }
      el.textContent = out;
      if (frame++ < end) timer = setTimeout(step, 38);
      else el.textContent = target;
    };
    timer = setTimeout(step, delay);
    return () => {
      clearTimeout(timer);
      el.textContent = target;
    };
  }, [children, delay]);

  return (
    <span className="text-[var(--amber-accent)]">
      <span className="sr-only">{children}</span>
      <span ref={ref} aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
