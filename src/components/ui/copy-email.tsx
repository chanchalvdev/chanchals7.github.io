"use client";

import { useRef, useState } from "react";

/** The address as selectable text plus a Copy button; falls back to selecting it. */
export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy");
  const ref = useRef<HTMLAnchorElement>(null);

  function copy() {
    const done = (text: string) => {
      setLabel(text);
      setTimeout(() => setLabel("Copy"), 1800);
    };
    navigator.clipboard
      ?.writeText(email)
      .then(() => done("Copied"))
      .catch(() => {
        if (ref.current) {
          const range = document.createRange();
          range.selectNodeContents(ref.current);
          getSelection()?.removeAllRanges();
          getSelection()?.addRange(range);
        }
        done("Selected");
      });
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <a ref={ref} href={`mailto:${email}`} className="font-mono text-[0.8rem] text-ink underline-offset-4 hover:underline">
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm text-ink transition hover:border-ink-faint"
      >
        <span aria-live="polite">{label}</span>
      </button>
    </span>
  );
}
