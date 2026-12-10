import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="wrap app-page" id="main-content" tabIndex={-1}>
      <p className="week-label">404</p>
      <h1>This page could not be found</h1>
      <p>
        The link may be old or mistyped. Your saved work in this browser is
        unchanged.
      </p>
      <div className="actions">
        <Button asChild variant="primary">
          <Link href="/course">Course curriculum</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/">Home</Link>
        </Button>
      </div>
    </main>
  );
}
