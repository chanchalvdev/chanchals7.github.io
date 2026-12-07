import { ArrowUpRight } from "lucide-react";
import { BOOKING_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export function BookCallButton({
  className,
  onClick,
  block = false,
}: {
  className?: string;
  onClick?: () => void;
  /** Full-width variant for the mobile menu. */
  block?: boolean;
}) {
  return (
    <a
      href={BOOKING_URL}
      target="_blank"
      rel="noopener"
      onClick={onClick}
      aria-label="Book a 15-minute call (opens in a new tab)"
      className={cn("book-call group", block && "book-call-block", className)}
    >
      <span>Book a call</span>
      {block ? <span className="ml-auto font-mono text-xs opacity-70">15 min</span> : null}
      <ArrowUpRight className="book-call-arrow size-4 shrink-0" aria-hidden="true" />
    </a>
  );
}
