"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const NBSP = " ";

/** Characters of `text`, uppercased and padded with blanks to `length`. */
function toChars(text: string, length: number) {
  const chars = Array.from(text.toUpperCase()).map((ch) => (ch === " " ? NBSP : ch));
  while (chars.length < length) chars.push(NBSP);
  return chars;
}

/**
 * One line of large split-flap tiles. It settles into `text` once on load or,
 * given several `text`s, keeps flipping between them every `interval` ms.
 * The first text is in the HTML, so the line reads without JavaScript; it is
 * decorative (aria-hidden) and the real words live in the page heading.
 */
export function SignFlaps({
  text,
  delay = 0,
  interval = 3600,
  className,
}: {
  text: string | readonly string[];
  delay?: number;
  interval?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const texts = typeof text === "string" ? [text] : text;
  // Every text gets as many tiles as the longest, so the line never jumps.
  const length = Math.max(...texts.map((t) => Array.from(t).length));
  const key = texts.join("|");

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const lines = key.split("|").map((t) => toChars(t, length));
    const tiles = Array.from(root.querySelectorAll<HTMLSpanElement>(".flap"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let current = 0;

    const flipTo = (target: string[], startDelay: number) => {
      tiles.forEach((el, i) => {
        const to = target[i] ?? NBSP;
        if (el.textContent === to && to === NBSP) return;
        let n = 4 + Math.floor(Math.random() * 6);
        const step = () => {
          el.classList.remove("is-flipping");
          void el.offsetWidth;
          el.classList.add("is-flipping");
          if (n-- > 0) {
            el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            timers.push(setTimeout(step, 62));
          } else {
            el.textContent = to;
          }
        };
        timers.push(setTimeout(step, startDelay + i * 45));
      });
    };

    const next = () => {
      // Wait out hidden tabs instead of flipping where no one can see it.
      if (!document.hidden) {
        current = (current + 1) % lines.length;
        flipTo(lines[current], 0);
      }
      timers.push(setTimeout(next, interval));
    };

    if (!reduced) flipTo(lines[0], delay);
    if (lines.length > 1 && !reduced) timers.push(setTimeout(next, delay + interval));

    return () => {
      timers.forEach(clearTimeout);
      tiles.forEach((el, i) => {
        el.classList.remove("is-flipping");
        el.textContent = lines[0][i] ?? NBSP;
      });
    };
  }, [key, length, delay, interval]);

  return (
    <span ref={ref} aria-hidden="true" className={cn("flap-cell", className)}>
      {toChars(texts[0], length).map((ch, i) => (
        <span key={i} className="flap">
          {ch}
        </span>
      ))}
    </span>
  );
}
