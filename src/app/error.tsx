"use client";
import { Recovery } from "@/components/shell/recovery";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <Recovery retry={reset} />;
}
