"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { ErrorState } from "@/components/common/error-state";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const message = searchParams.get("message") ?? "An authentication error occurred";
  const redirect = searchParams.get("redirect") ?? "/auth/loading";

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 p-8">
      <ErrorState
        title="Authentication Error"
        message={message}
        onRetry={() => {
          window.location.href = redirect;
        }}
      />
      <Button variant="ghost" asChild>
        <Link href="/">Return home</Link>
      </Button>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<Spinner className="mx-auto" />}>
      <AuthErrorContent />
    </Suspense>
  );
}
