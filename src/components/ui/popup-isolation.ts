"use client";

import { inertOthers, supportsInert } from "aria-hidden";
import { useLayoutEffect, useState } from "react";

export function usePopupIsolation() {
  const [content, setContent] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (content && supportsInert()) {
      // Radix hides background content from assistive technology. Inert also
      // disables its focus targets while the modal popup is mounted.
      return inertOthers(content, content.ownerDocument.body);
    }
  }, [content]);

  return setContent;
}
