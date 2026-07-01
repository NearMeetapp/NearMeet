"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, ChevronDown, LogIn, ShieldCheck, Video } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

function authRedirect(path: string) {
  return `/auth/loading?redirect=${encodeURIComponent(path)}`;
}

export function MeetingEntryHub({ className }: { className?: string }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [code, setCode] = React.useState("");
  const [verifyCode, setVerifyCode] = React.useState("");

  const go = (path: string) => {
    if (isAuthenticated) {
      router.push(path);
    } else {
      router.push(authRedirect(path));
    }
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    go(`/join-meeting?code=${encodeURIComponent(trimmed)}`);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = verifyCode.trim().toUpperCase();
    if (!trimmed) return;
    router.push(`/verify?code=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className={cn("grid gap-4 md:grid-cols-3", className)}>
      <Card variant="elevated" className="elevated-card-interactive">
        <CardHeader className="pb-3">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Video className="h-5 w-5" />
          </div>
          <CardTitle className="text-lg">Start a meeting</CardTitle>
          <CardDescription>Instant or scheduled — HD video with one click</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button className="w-full" onClick={() => go("/create-meeting?type=instant")}>
            New meeting
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full">
                More options
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-56">
              <DropdownMenuItem onClick={() => go("/create-meeting?type=scheduled")}>
                <Calendar className="mr-2 h-4 w-4" />
                Schedule for later
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => go("/dashboard/meetings/templates")}>
                Use a template
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardContent>
      </Card>

      <Card variant="elevated" className="elevated-card-interactive">
        <CardHeader className="pb-3">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LogIn className="h-5 w-5" />
          </div>
          <CardTitle className="text-lg">Join a meeting</CardTitle>
          <CardDescription>Enter the code shared by your host</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleJoin} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="join-code" className="sr-only">
                Meeting code
              </Label>
              <Input
                id="join-code"
                placeholder="XXXXX-XXXX"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="font-mono uppercase tracking-widest"
                autoComplete="off"
              />
            </div>
            <Button type="submit" variant="outline" className="w-full" disabled={!code.trim()}>
              Join
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card variant="elevated" className="elevated-card-interactive border-[hsl(var(--near-brand)/0.2)]">
        <CardHeader className="pb-3">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--near-brand)/0.1)] text-[hsl(var(--near-brand))]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <CardTitle className="text-lg">Verify a meeting</CardTitle>
          <CardDescription>Check on-chain proof of meeting metadata</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="verify-code" className="sr-only">
                Meeting code to verify
              </Label>
              <Input
                id="verify-code"
                placeholder="XXXXX-XXXX"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.toUpperCase())}
                className="font-mono uppercase tracking-widest"
                autoComplete="off"
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              className="w-full border-[hsl(var(--near-brand)/0.3)] hover:bg-[hsl(var(--near-brand)/0.05)]"
              disabled={!verifyCode.trim()}
            >
              Verify
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">
            Optional NEAR verification —{" "}
            <Link href="/verify" className="underline underline-offset-2 hover:text-foreground">
              Learn more
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
