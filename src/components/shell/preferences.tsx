"use client";

import { Feather } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { useCourse } from "@/lib/storage/store";

export function Preferences() {
  const lite = useCourse((state) => state.lite);
  useEffect(() => {
    void useCourse.persist.rehydrate();
  }, []);
  useEffect(() => {
    document.documentElement.dataset.lite = String(lite);
  }, [lite]);
  return null;
}
export function useStaticMode() {
  const lite = useCourse((state) => state.lite);
  const reduced = useReducedMotion();
  return lite || Boolean(reduced);
}
export function LiteToggle() {
  const lite = useCourse((state) => state.lite);
  const set = useCourse((state) => state.setLite);
  return (
    <button
      type="button"
      className="lite-toggle"
      role="switch"
      aria-checked={lite}
      title="Use lightweight static diagrams"
      onClick={() => set(!lite)}
    >
      <Feather size={16} aria-hidden /> Lite Mode{" "}
      <span className="switch-track" aria-hidden />
    </button>
  );
}
