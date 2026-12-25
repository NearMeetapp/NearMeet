"use client";

import { memo, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const MeetingContainer = memo(function MeetingContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative flex min-h-dvh flex-col overflow-hidden", className)}>
      {children}
    </div>
  );
});

export const MeetingViewport = memo(function MeetingViewport({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative flex min-h-0 flex-1 flex-col overflow-hidden", className)}>
      {children}
    </div>
  );
});

export const MeetingBody = memo(function MeetingBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col lg:flex-row", className)}>{children}</div>
  );
});

export const MeetingContent = memo(function MeetingContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "flex min-h-0 flex-1 flex-col bg-[#1e2420] px-3 pb-36 pt-2 sm:px-4 sm:pb-28 lg:px-6",
        className,
      )}
    >
      {children}
    </main>
  );
});

export interface MeetingLayoutProps {
  header?: ReactNode;
  footer?: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
  className?: string;
}

export const MeetingLayout = memo(function MeetingLayout({
  header,
  footer,
  sidebar,
  children,
  className,
}: MeetingLayoutProps) {
  return (
    <MeetingContainer className={className}>
      {header}
      <MeetingViewport>
        <MeetingBody>
          <MeetingContent>{children}</MeetingContent>
          {sidebar}
        </MeetingBody>
      </MeetingViewport>
      {footer}
    </MeetingContainer>
  );
});
