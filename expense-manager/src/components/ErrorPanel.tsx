"use client";

import { Button } from "@/components/ui/Button";

/** Shared UI for `error.tsx` boundaries. */
export function ErrorPanel({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-6">
      <h2 className="text-lg font-semibold text-rose-900">We couldn't load this page</h2>
      <p className="mt-1 text-sm text-rose-800">{error.message || "An unexpected error occurred."}</p>
      <Button variant="secondary" onClick={reset} className="mt-4">
        Try again
      </Button>
    </div>
  );
}
