"use client";

import { Sparkles } from "lucide-react";
import { ASK_ME_ENDPOINT, openAskMe } from "@/lib/ask-me";
import { cn } from "@/lib/utils";

/**
 * Opens the "Ask about Chanchal" chat. Same look as the (retired) Book a call
 * button; renders nothing when the chat is disabled, like the chat itself.
 */
export function AskChanchalButton({
  className,
  onClick,
  block = false,
}: {
  className?: string;
  onClick?: () => void;
  /** Full-width variant for the mobile menu. */
  block?: boolean;
}) {
  if (!ASK_ME_ENDPOINT) return null;

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        openAskMe();
      }}
      className={cn("book-call group", block && "book-call-block", className)}
    >
      <Sparkles className="size-4 shrink-0" aria-hidden="true" />
      <span>Ask Chanchal</span>
      {block ? <span className="ml-auto font-mono text-xs opacity-70">AI chat</span> : null}
    </button>
  );
}
