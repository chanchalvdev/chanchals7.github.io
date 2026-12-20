"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AskChanchalButton } from "@/components/ui/ask-chanchal-button";
import { LocalClock } from "@/components/ui/local-clock";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Work", href: "/#projects" },
  { label: "Projects", href: "/projects/" },
  { label: "Writing", href: "/blog/" },
  { label: "Contact", href: "/#contact" },
];

/** Section links are "current" on their route; hash links never are. */
function isCurrent(pathname: string, href: string) {
  return !href.includes("#") && pathname.startsWith(href.replace(/\/$/, ""));
}

/**
 * Fixed top bar that fades into the field instead of sitting on a panel:
 * the wordmark, Abu Dhabi coordinates and time, the main links and Ask.
 */
export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-page/95 via-page/70 to-transparent pb-8",
        menuOpen && "bg-page pb-0",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-page"
      >
        Skip to content
      </a>

      <div className="flex items-center justify-between gap-4 px-[clamp(20px,4vw,56px)] pt-5">
        <div className="flex items-baseline gap-5">
          <Link href="/" className="font-display text-[0.9rem] font-semibold tracking-[-0.01em] text-ink">
            chanchal<span className="text-break">.</span>verma
          </Link>
          <span className="hidden font-mono text-[0.7rem] tracking-[0.04em] text-ink-faint lg:inline">
            24.45°N 54.38°E · <LocalClock />
          </span>
        </div>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
            {navLinks.map((link) => {
              const current = isCurrent(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "font-mono text-[0.72rem] uppercase tracking-[0.1em] transition hover:text-ink",
                    current ? "text-ink" : "text-ink-faint",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          {/* Phones already have the floating chat launcher. */}
          <AskChanchalButton className="hidden min-h-9 px-4 text-[0.8rem] sm:inline-flex" />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-ink-soft transition hover:bg-muted hover:text-ink md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-sections"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-sections"
          aria-label="Main"
          className="max-h-[calc(100svh-4.5rem)] overflow-y-auto border-b border-border px-5 pb-4 pt-3 md:hidden"
        >
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center border-b border-border font-display text-lg text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
