"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
export function Recovery({ retry }: { retry: () => void }) {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  return (
    <main className="wrap app-page" id="main-content">
      <h1>{online ? "This page did not load" : "You’re offline"}</h1>
      <p>
        Work saved in this browser is still available when the page reloads.
      </p>
      <div className="actions">
        <button type="button" className="button primary" onClick={retry}>
          Try again
        </button>
        <Link className="button secondary" href="/course">
          Course curriculum
        </Link>
      </div>
    </main>
  );
}
export function LoadingNotice() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <main className="wrap app-page" id="main-content">
      <p role="status">
        {slow ? "This page is taking longer than expected." : "Loading lesson…"}
      </p>
      {slow && (
        <button
          type="button"
          className="button secondary"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>
      )}
    </main>
  );
}
