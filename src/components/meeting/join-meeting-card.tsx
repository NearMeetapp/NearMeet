"use client";

import { JoinMeetingButton } from "@/components/common/join-meeting-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LiveStatusDot } from "@/components/meeting/live-status-dot";
import { cn } from "@/lib/utils";
import { MEETING_CODE_PLACEHOLDER } from "@/utils/meeting-code";

export interface JoinMeetingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  code?: string;
  password?: string;
  onCodeChange?: (code: string) => void;
  onPasswordChange?: (password: string) => void;
  onJoin?: () => void;
  loading?: boolean;
  requiresPassword?: boolean;
  status?: "live" | "offline" | "connecting" | "waiting";
  hostName?: string;
}

export function JoinMeetingCard({
  code = "",
  password = "",
  onCodeChange,
  onPasswordChange,
  onJoin,
  loading = false,
  requiresPassword = false,
  status = "waiting",
  hostName,
  className,
  ...props
}: JoinMeetingCardProps) {
  return (
    <Card variant="glass" className={cn("w-full max-w-md", className)} {...props}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <LiveStatusDot status={status} />
          <CardTitle>Join Meeting</CardTitle>
        </div>
        <CardDescription>
          {hostName ? `${hostName} is hosting` : "Enter the meeting code to join"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="meeting-code">Meeting Code</Label>
          <Input
            id="meeting-code"
            placeholder={MEETING_CODE_PLACEHOLDER}
            value={code}
            onChange={(e) => onCodeChange?.(e.target.value.toUpperCase())}
            className="glass-input font-mono uppercase tracking-widest"
            aria-required="true"
            autoComplete="off"
          />
        </div>
        {requiresPassword && (
          <div className="space-y-2">
            <Label htmlFor="meeting-password">Password</Label>
            <Input
              id="meeting-password"
              type="password"
              value={password}
              onChange={(e) => onPasswordChange?.(e.target.value)}
              className="glass-input"
              aria-required="true"
            />
          </div>
        )}
      </CardContent>
      <CardFooter>
        <JoinMeetingButton
          className="w-full"
          loading={loading}
          disabled={!code.trim()}
          onClick={onJoin}
        />
      </CardFooter>
    </Card>
  );
}
