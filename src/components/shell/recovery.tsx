"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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
    <main className="wrap app-page" id="main-content" tabIndex={-1}>
      <h1>{online ? "This page did not load" : "You’re offline"}</h1>
      <p>
        Work saved in this browser is still available when the page reloads.
      </p>
      <div className="actions">
        <Button type="button" variant="primary" onClick={retry}>
          Try again
        </Button>
        <Button asChild variant="secondary">
          <Link href="/course">Course curriculum</Link>
        </Button>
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
    <main className="wrap app-page" id="main-content" tabIndex={-1}>
      <p role="status">
        {slow ? "This page is taking longer than expected." : "Loading lesson…"}
      </p>
      {slow && (
        <Button
          type="button"
          variant="secondary"
          onClick={() => window.location.reload()}
        >
          Reload page
        </Button>
      )}
    </main>
  );
}
