"use client";

import { Clock, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/common/spinner";
import { cn } from "@/lib/utils";

export interface WaitingRoomCardProps extends React.HTMLAttributes<HTMLDivElement> {
  meetingName: string;
  hostName: string;
  hostImage?: string | null;
  participantCount?: number;
  waitingMessage?: string;
  onAdmit?: () => void;
  isHost?: boolean;
  loading?: boolean;
}

export function WaitingRoomCard({
  meetingName,
  hostName,
  hostImage,
  participantCount = 0,
  waitingMessage = "The host will let you in shortly",
  onAdmit,
  isHost = false,
  loading = false,
  className,
  ...props
}: WaitingRoomCardProps) {
  return (
    <Card variant="glass" className={cn("w-full max-w-lg", className)} {...props}>
      <CardHeader className="text-center">
        <div className="mx-auto mb-4">
          <Avatar className="h-16 w-16">
            {hostImage && <AvatarImage src={hostImage} alt={hostName} />}
            <AvatarFallback>{hostName.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        </div>
        <CardTitle>{meetingName}</CardTitle>
        <CardDescription>Hosted by {hostName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-center">
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Clock className="h-4 w-4" aria-hidden="true" />
          <p className="text-sm">{waitingMessage}</p>
        </div>
        {participantCount > 0 && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{participantCount} waiting</span>
          </div>
        )}
        {loading && (
          <div className="flex items-center justify-center gap-2" role="status">
            <Spinner size="sm" />
            <span className="text-sm text-muted-foreground">Connecting...</span>
          </div>
        )}
      </CardContent>
      {isHost && onAdmit && (
        <CardFooter className="justify-center">
          <Button variant="meeting" onClick={onAdmit} disabled={loading}>
            Admit Participant
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
