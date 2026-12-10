"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { observeStorage, useCourse } from "@/lib/storage/store";

export function SkipLink() {
  return (
    /* biome-ignore lint/a11y/useValidAnchor: the href is the no-script fallback and the handler moves focus. */
    <a
      className="skip"
      href="#main-content"
      onClick={(event) => {
        const target = document.getElementById("main-content");
        if (!target) return;
        event.preventDefault();
        target.focus();
        target.scrollIntoView({ block: "start", behavior: "instant" });
        window.history.replaceState(null, "", "#main-content");
      }}
    >
      Skip to content
    </a>
  );
}

export function Preferences() {
  const warning = useCourse((state) => state.warning);
  const exportData = useCourse((state) => state.exportData);
  const conflicts = useCourse((state) => state.conflicts);
  const forceConflicts = useCourse((state) => state.forceConflicts);
  const reloadConflicts = useCourse((state) => state.reloadConflicts);
  const [online, setOnline] = useState(true);
  useEffect(observeStorage, []);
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
          {conflicts.length > 0 && (
            <>
              <Button type="button" onClick={forceConflicts}>
                Keep this tab’s version
              </Button>{" "}
              <Button type="button" onClick={() => void reloadConflicts()}>
                Load saved account work
              </Button>{" "}
            </>
          )}
          <Button onClick={exportData}>Export this profile</Button>
        </aside>
      )}
    </>
  );
}

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(listener: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", listener);
  return () => preference.removeEventListener("change", listener);
}
const readMotion = () => window.matchMedia(motionQuery).matches;
const serverMotion = () => true;

export function useStaticMode() {
  return useSyncExternalStore(subscribeToMotion, readMotion, serverMotion);
}
