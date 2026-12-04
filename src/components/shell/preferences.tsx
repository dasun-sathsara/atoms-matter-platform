"use client";

import IconLeaf from "@tabler/icons-react/icons/IconLeaf";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/ui/icon";
import { observeStorage, useCourse } from "@/lib/storage/store";

export function Preferences() {
  const lite = useCourse((state) => state.lite);
  const ready = useCourse((state) => state.ready);
  const warning = useCourse((state) => state.warning);
  const exportData = useCourse((state) => state.exportData);
  const [online, setOnline] = useState(true);
  useEffect(observeStorage, []);
  useEffect(() => {
    if (ready) document.documentElement.dataset.lite = String(lite);
  }, [lite, ready]);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return (
    <>
      {!online && (
        <aside className="system-notice" role="status">
          Offline. This open lesson and local drafts are available. Reconnect to
          open new pages.
        </aside>
      )}
      {warning && (
        <aside className="system-notice" role="status">
          {warning}{" "}
          <button
            type="button"
            className="button secondary"
            onClick={exportData}
          >
            Export this profile
          </button>
        </aside>
      )}
    </>
  );
}
export function useStaticMode() {
  const lite = useCourse((state) => state.lite || !state.ready);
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
      <AppIcon glyph={IconLeaf} size="small" /> Lite Mode{" "}
      <span className="switch-track" aria-hidden />
    </button>
  );
}
