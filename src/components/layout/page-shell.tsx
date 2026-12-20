import type { ReactNode } from "react";
import { ParticleField } from "@/components/latent/particle-field";
import { cn } from "@/lib/utils";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

/**
 * Inner pages: the fixed navbar, a quiet ambient field behind the content,
 * and the footer. Content starts below the navbar.
 */
export function PageShell({
  children,
  className,
  footer = true,
}: {
  children: ReactNode;
  className?: string;
  footer?: boolean;
}) {
  return (
    <>
      <ParticleField scene="ambient" density="ambient" />
      <Navbar />
      <main id="main" className={cn("page-content flex-1 pt-24 sm:pt-28", className)}>
        {children}
      </main>
      {footer ? <Footer /> : null}
    </>
  );
}
