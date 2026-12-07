"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
// Book a call is retired for now; "Ask Chanchal" (the AI chat) replaces it.
// import { BookCallButton } from "@/components/ui/book-call-button";
import { AskChanchalButton } from "@/components/ui/ask-chanchal-button";

const navLinks = [
  { label: "Work", href: "/#projects" },
  { label: "Projects", href: "/projects/" },
  { label: "Writing", href: "/blog/" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="glass sticky top-0 z-50 border-x-0 border-t-0">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-page"
      >
        Skip to content
      </a>

      <div className="wrap flex items-center justify-between gap-4 py-3.5">
        <Link
          href="/"
          className="text-[0.95rem] font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
        >
          Chanchal Verma
        </Link>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="text-sm text-ink-faint transition hover:text-ink">
                {link.label}
              </a>
            ))}
          </nav>
          {/* <BookCallButton className="hidden sm:inline-flex" /> */}
          <AskChanchalButton />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-ink-soft transition hover:bg-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:hidden"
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
          className="wrap max-h-[calc(100svh-4.5rem)] overflow-y-auto border-t border-border pb-4 pt-2 md:hidden"
        >
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center border-b border-border text-base text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
            {/* <li className="pt-4">
              <BookCallButton block onClick={() => setMenuOpen(false)} />
            </li> */}
            {/* Ask Chanchal is already in the bar above the menu at every width. */}
          </ul>
        </nav>
      )}
    </header>
  );
}
