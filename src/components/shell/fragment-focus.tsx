"use client";

import { useFragmentTarget } from "./fragment-target";

export function FragmentFocus({ anchors }: { anchors: readonly string[] }) {
  useFragmentTarget(anchors);
  return null;
}
