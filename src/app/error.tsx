"use client";

import { useEffect } from "react";

function friendlyMessage(error: Error & { digest?: string }): string {
  const raw = error.message ?? "";
  if (/Server Components render|digest property/i.test(raw)) {
    return "A server error occurred. Confirm Vercel env vars (DATABASE_URL, JWT_SECRET, LiveKit, NEXT_PUBLIC_APP_URL), then redeploy. Check Runtime Logs for the digest.";
  }
  return raw || "Unexpected error";
}

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="max-w-md text-center text-muted-foreground">{friendlyMessage(error)}</p>
      {error.digest ? (
        <p className="font-mono text-xs text-muted-foreground">Digest: {error.digest}</p>
      ) : null}
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
