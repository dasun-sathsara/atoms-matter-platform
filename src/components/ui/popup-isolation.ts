"use client";

import { inertOthers, supportsInert } from "aria-hidden";
import { useCallback } from "react";

export function usePopupIsolation() {
  return useCallback((content: HTMLElement | null) => {
    if (content?.isConnected && supportsInert()) {
      // Release the background when the portal ref detaches, before Radix
      // restores focus to its trigger.
      return inertOthers(content, content.ownerDocument.body);
    }
  }, []);
}
