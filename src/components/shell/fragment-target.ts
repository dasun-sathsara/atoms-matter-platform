"use client";

import { useEffect } from "react";
import { useCourse } from "@/lib/storage/store";

export function useFragmentTarget(anchors: readonly string[]) {
  const ready = useCourse((state) => state.ready);
  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    const focusFragment = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const id = window.location.hash.slice(1);
        if (!anchors.includes(id)) return;
        const target = document.getElementById(id);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    focusFragment();
    window.addEventListener("hashchange", focusFragment);
    window.addEventListener("popstate", focusFragment);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", focusFragment);
      window.removeEventListener("popstate", focusFragment);
    };
  }, [anchors, ready]);
}
