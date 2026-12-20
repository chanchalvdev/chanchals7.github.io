import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Inner-page title block in the home page's voice: a mono label, a display
 * headline whose second half is light and muted, and a lede.
 */
export function PageHeader({
  label,
  title,
  accent,
  lede,
  back,
  children,
}: {
  label: string;
  title: string;
  /** Second half of the headline, set light and muted. */
  accent?: string;
  lede?: ReactNode;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <header className="wrap pt-6 sm:pt-10">
      {back ? (
        <Link
          href={back.href}
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-ink-faint transition hover:text-ink"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          {back.label}
        </Link>
      ) : null}
      <p className={`bp-divider lbl text-ink-faint ${back ? "mt-10" : ""}`}>{label}</p>
      <h1 className="text-display mt-5 max-w-5xl text-[clamp(2.5rem,6vw,5.5rem)] text-ink">
        {title}
        {accent ? <span className="serif-accent"> {accent}</span> : null}
      </h1>
      {lede ? <div className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">{lede}</div> : null}
      {children}
    </header>
  );
}
