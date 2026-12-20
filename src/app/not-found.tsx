"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { SheetLoader } from "@/components/ui/sheet-loader";

export default function NotFound() {
  const [redirecting, setRedirecting] = useState(true);

  useEffect(() => {
    // Posts published after the last static build have no exported page yet;
    // GitHub Pages serves 404.html for them, so hand off to the client viewer.
    const match = window.location.pathname.match(/^\/blog\/post\/([^/]+)\/?$/);
    if (match) {
      window.location.replace(`/blog/post/?id=${encodeURIComponent(match[1])}`);
      return;
    }
    // Client component, so no metadata export — set the tab title here.
    document.title = "Page not found | Chanchal Verma";
    setRedirecting(false);
  }, []);

  if (redirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center px-5">
        <SheetLoader label="Opening post" detail="Handing off to the post viewer" />
      </div>
    );
  }

  return (
    <PageShell>
      <div className="wrap flex min-h-[60vh] flex-col items-center justify-center text-center">
        <p className="bp-divider lbl text-ink-faint">404 · Outside the distribution</p>
        <h1 className="text-display mt-6 text-[clamp(2.75rem,7vw,6rem)] text-ink">
          Page not <span className="serif-accent">found</span>
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
          This point is not in the space. It may have moved, or it never existed.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <Link href="/" className="btn-primary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back home
          </Link>
          <Link href="/projects/" className="btn-ghost">
            Browse the work
          </Link>
          <Link href="/blog/" className="btn-ghost">
            Read the writing
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
