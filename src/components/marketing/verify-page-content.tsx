"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { MEETING_CODE_PLACEHOLDER } from "@/utils/meeting-code";

export function VerifyPageContent() {
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();
  const [code, setCode] = React.useState(searchParams.get("code") ?? "");

  const signInHref = `/auth/loading?redirect=${encodeURIComponent(
    `/verify?code=${encodeURIComponent(code.trim().toUpperCase())}`,
  )}`;

  return (
    <div className="marketing-container max-w-2xl py-16 md:py-24">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[hsl(var(--near-brand)/0.1)] text-[hsl(var(--near-brand))]">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="marketing-heading text-3xl sm:text-4xl">Verify a meeting</h1>
        <p className="marketing-subheading mx-auto">
          Check whether a meeting&apos;s metadata has been registered on NEAR Protocol for
          tamper-evident proof of host, time, and attendance.
        </p>
      </div>

      <Card variant="elevated" className="mt-10">
        <CardHeader>
          <CardTitle>Enter meeting code</CardTitle>
          <CardDescription>
            Use the code from your invitation or meeting details page.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="verify-meeting-code">Meeting code</Label>
            <Input
              id="verify-meeting-code"
              placeholder={MEETING_CODE_PLACEHOLDER}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="font-mono uppercase tracking-widest"
            />
          </div>

          {isAuthenticated ? (
            <Button asChild className="w-full" disabled={!code.trim()}>
              <Link href={`/join-meeting?code=${encodeURIComponent(code.trim().toUpperCase())}`}>
                Open meeting
              </Link>
            </Button>
          ) : (
            <Button asChild className="w-full" disabled={!code.trim()}>
              <Link href={signInHref}>Sign in to verify</Link>
            </Button>
          )}

          <p className="text-center text-xs text-muted-foreground">
            Verification is optional. Meetings work fully without on-chain registration.
          </p>
        </CardContent>
      </Card>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          { step: "1", text: "Host registers meeting on NEAR from meeting details" },
          { step: "2", text: "Metadata hash stored immutably on-chain" },
          { step: "3", text: "Anyone with the code can verify authenticity" },
        ].map((item) => (
          <div key={item.step} className="elevated-card p-4 text-center">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-semibold">
              {item.step}
            </span>
            <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
