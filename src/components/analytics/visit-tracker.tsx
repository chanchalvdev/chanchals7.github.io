"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackVisit } from "@/lib/visits";

/** Reports each page view once. Renders nothing. */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) trackVisit(pathname);
  }, [pathname]);

  return null;
}
