"use client";

import { Button, StatusBanner } from "@/components/ui/Primitives";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16 space-y-4">
      <StatusBanner tone="danger" title="Something went wrong in this view">
        <p>{error.message || "An unexpected application error occurred."}</p>
      </StatusBanner>
      <Button onClick={reset}>Retry loading view</Button>
    </div>
  );
}
