"use client";

import type { ReactNode } from "react";
import { ASK_ME_ENDPOINT, openAskMe } from "@/lib/ask-me";

/**
 * Opens the Ask Chanchal chat. When the chat is disabled it becomes a plain
 * mailto link, so the call to action never disappears.
 */
export function AskButton({
  className,
  children,
  email,
  onClick,
}: {
  className?: string;
  children: ReactNode;
  email: string;
  onClick?: () => void;
}) {
  if (!ASK_ME_ENDPOINT) {
    return (
      <a className={className} href={`mailto:${email}`} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        onClick?.();
        openAskMe();
      }}
    >
      {children}
    </button>
  );
}
