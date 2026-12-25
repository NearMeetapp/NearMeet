"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Keyboard,
  PanelLeft,
  Phone,
  Plus,
  Settings,
  ShieldCheck,
  Video,
} from "lucide-react";

import { BrandLogo } from "@/components/brand";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePastMeetingsQuery, useUpcomingMeetingsQuery } from "@/hooks/queries/use-meetings-query";
import { joinMeetingAction } from "@/actions/meeting.actions";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { normalizeMeetingCode } from "@/utils/meeting-code";
import type { MeetingDetail } from "@/types/meeting.types";

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfWeek(date: Date): Date {
  const next = startOfDay(date);
  next.setDate(next.getDate() - next.getDay());
  return next;
}

function extractCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    const parts = url.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return normalizeMeetingCode(decodeURIComponent(last));
  } catch {
    /* plain code */
  }
  return normalizeMeetingCode(trimmed);
}

export function DashboardHome() {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [selected, setSelected] = useState(today);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today));
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const { data: upcoming = [], isLoading: upcomingLoading } = useUpcomingMeetingsQuery();
  const { data: past = [], isLoading: pastLoading } = usePastMeetingsQuery();

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );
  const loading = upcomingLoading || pastLoading;
  const meetings = useMemo(() => {
    const seen = new Set<string>();
    return [...upcoming, ...past]
      .filter((meeting) => {
        if (!meeting.scheduledAt || seen.has(meeting.id)) return false;
        seen.add(meeting.id);
        return sameDay(new Date(meeting.scheduledAt), selected);
      })
      .sort(
        (a, b) => new Date(a.scheduledAt ?? 0).getTime() - new Date(b.scheduledAt ?? 0).getTime(),
      );
  }, [upcoming, past, selected]);

  const isToday = sameDay(selected, today);
  const dateLabel = selected.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  async function join() {
    const value = extractCode(code);
    if (!value) return;
    setJoining(true);
    try {
      await joinMeetingAction({ code: value, password: "" });
    } catch (error) {
      if (isNextRedirect(error)) throw error;
      const message = error instanceof Error ? error.message : "Could not join that meeting";
      toast.error(
        message.includes("Invalid")
          ? "Enter a code like 7FH3K-9DLS, or paste a meeting link."
          : message,
      );
      setJoining(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-[72px] shrink-0 flex-col items-center gap-2 border-r border-[#e8eaed] py-3 dark:border-white/10 sm:flex">
        <BrandLogo href="/dashboard" variant="mark" surface="light" className="mb-2 dark:hidden" />
        <BrandLogo
          href="/dashboard"
          variant="mark"
          surface="dark"
          className="mb-2 hidden dark:flex"
        />
        <RailLink href="/dashboard" label="Meetings" icon={Video} active />
        <RailLink href="/history" label="Calls" icon={Phone} />
        <button
          type="button"
          className="mt-auto flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] text-[#444746] hover:bg-[#f0f4f9] dark:text-[#c4c7c5] dark:hover:bg-white/10"
          onClick={() => setNavOpen(true)}
        >
          <PanelLeft className="h-5 w-5" aria-hidden />
          Menu
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-6">
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-full px-2 text-sm text-[#444746] hover:bg-[#f0f4f9] dark:text-[#c4c7c5] dark:hover:bg-white/10 sm:hidden"
            onClick={() => setNavOpen(true)}
            aria-label="Show navigation"
          >
            <PanelLeft className="h-5 w-5" aria-hidden />
          </button>
          <BrandLogo href="/dashboard" variant="wordmark" className="mr-1 hidden md:flex" />
          <form
            className="order-last flex w-full min-w-0 items-center gap-2 sm:order-none sm:mx-auto sm:max-w-xl"
            onSubmit={(event) => {
              event.preventDefault();
              void join();
            }}
          >
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-[#f0f4f9] px-4 py-2 text-sm text-[#444746] dark:bg-white/10 dark:text-[#e8eaed]">
              <Keyboard
                className="h-4 w-4 shrink-0 text-[#444746] dark:text-[#c4c7c5]"
                aria-hidden
              />
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Enter a code or link"
                aria-label="Enter a code or link"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#444746] dark:placeholder:text-[#c4c7c5]"
              />
            </label>
            <Button
              type="submit"
              variant="ghost"
              disabled={!code.trim() || joining}
              className="rounded-full px-4 text-[#0b57d0] hover:bg-[#e8f0fe] disabled:text-[#9aa0a6] dark:text-[#a8c7fa] dark:hover:bg-white/10"
            >
              {joining ? "Joining" : "Join"}
            </Button>
          </form>
          <NewMeetingMenu />
          <div className="ml-auto flex items-center gap-1">
            <IconLink href="/features" label="Help" className="hidden sm:inline-flex">
              <HelpCircle className="h-5 w-5" />
            </IconLink>
            <IconLink href="/settings" label="Settings" className="hidden sm:inline-flex">
              <Settings className="h-5 w-5" />
            </IconLink>
            <UserMenu />
          </div>
        </header>
        <div className="flex gap-2 px-4 pb-2 sm:hidden">
          <RailLink href="/dashboard" label="Meetings" icon={Video} active />
          <RailLink href="/history" label="Calls" icon={Phone} />
        </div>

        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 pb-16 pt-4 sm:px-8 sm:pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <button
              type="button"
              className="inline-flex items-center gap-2 text-2xl font-normal tracking-tight"
              onClick={() => {
                setSelected(today);
                setWeekStart(startOfWeek(today));
              }}
            >
              {dateLabel}
              <Calendar className="h-5 w-5 text-[#444746] dark:text-[#c4c7c5]" aria-hidden />
            </button>
            <div className="flex w-full min-w-0 items-center gap-0.5 sm:w-auto sm:gap-1">
              <button
                type="button"
                className="shrink-0 rounded-full p-1.5 hover:bg-[#f0f4f9] dark:hover:bg-white/10 sm:p-2"
                aria-label="Previous week"
                onClick={() => setWeekStart((start) => addDays(start, -7))}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div
                className="flex min-w-0 flex-1 items-center justify-between gap-0.5 sm:gap-2"
                role="listbox"
                aria-label="Week"
              >
                {days.map((day) => {
                  const active = sameDay(day, selected);
                  const current = sameDay(day, today);
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => setSelected(startOfDay(day))}
                      className="flex w-8 flex-col items-center gap-1 text-[10px] font-medium tracking-wide text-[#444746] dark:text-[#c4c7c5] sm:w-10 sm:text-[11px]"
                    >
                      {WEEKDAYS[day.getDay()]}
                      <span
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full text-sm sm:h-9 sm:w-9",
                          active && "bg-[#0b57d0] text-white",
                          !active && current && "text-[#0b57d0] dark:text-[#a8c7fa]",
                          !active && "hover:bg-[#f0f4f9] dark:hover:bg-white/10",
                        )}
                      >
                        {day.getDate()}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="rounded-full p-2 hover:bg-[#f0f4f9] dark:hover:bg-white/10"
                aria-label="Next week"
                onClick={() => setWeekStart((start) => addDays(start, 7))}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl bg-[#e8f0fe] px-4 py-3 text-sm text-[#041e49] dark:bg-[#394457] dark:text-[#d3e3fd] sm:flex-row sm:items-center sm:rounded-full">
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="font-medium">Your meeting is safe</p>
              <p className="text-[#041e49]/80 dark:text-[#d3e3fd]/80">
                No one can join a meeting unless invited or admitted by the host.
              </p>
            </div>
            <button
              type="button"
              className="shrink-0 rounded-full border border-[#0b57d0]/30 px-3 py-1.5 text-sm font-medium text-[#0b57d0] hover:bg-white/60 dark:border-[#a8c7fa]/40 dark:text-[#a8c7fa] dark:hover:bg-white/10"
              onClick={() => setSafetyOpen(true)}
            >
              Learn more
            </button>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            {loading ? (
              <div className="h-40 w-full max-w-md animate-pulse rounded-2xl bg-[#f0f4f9] dark:bg-white/10" />
            ) : meetings.length === 0 ? (
              <>
                <EmptyDayArt />
                <h1 className="mt-6 px-2 text-xl font-normal tracking-tight sm:text-[28px]">
                  {isToday ? "No meetings scheduled for today" : `No meetings on ${dateLabel}`}
                </h1>
                <p className="mt-2 text-[#444746] dark:text-[#c4c7c5]">
                  Schedule a meeting or enjoy the free time
                </p>
                <Button
                  asChild
                  className="mt-6 h-12 rounded-full bg-[#1e8e3e] px-6 text-white hover:bg-[#188038]"
                >
                  <Link href="/create-meeting?type=scheduled">
                    <Plus className="mr-2 h-4 w-4" />
                    New
                  </Link>
                </Button>
              </>
            ) : (
              <ul className="w-full max-w-2xl space-y-2 text-left" role="list">
                {meetings.map((meeting) => (
                  <DayMeeting key={meeting.id} meeting={meeting} />
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-64 bg-white p-0 dark:bg-[#1e2420]">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <DashboardSidebar mobile onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>

      <Dialog open={safetyOpen} onOpenChange={setSafetyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Your meeting is safe</DialogTitle>
            <DialogDescription>
              Hosts decide who gets in. People you invite can join. Everyone else waits until the
              host admits them. You can also lock a room or turn on a waiting room from the host
              controls once the call starts.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DayMeeting({ meeting }: { meeting: MeetingDetail }) {
  const time = meeting.scheduledAt
    ? new Date(meeting.scheduledAt).toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      })
    : "Anytime";

  return (
    <li>
      <Link
        href={`/dashboard/meetings/${meeting.id}`}
        className="flex items-center justify-between rounded-2xl border border-[#e8eaed] px-4 py-3 hover:bg-[#f8f9fa] dark:border-white/10 dark:hover:bg-white/5"
      >
        <div className="min-w-0">
          <p className="truncate font-medium">{meeting.name}</p>
          <p className="text-sm text-[#444746] dark:text-[#c4c7c5]">
            {time} · {meeting.code}
          </p>
        </div>
        <span className="text-sm text-[#0b57d0] dark:text-[#a8c7fa]">Open</span>
      </Link>
    </li>
  );
}

function isNextRedirect(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

function NewMeetingMenu() {
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="h-10 rounded-full bg-[#c4eed0] px-3 text-[#0d652d] hover:bg-[#b7e7c5] sm:px-4">
          <Video className="mr-2 h-4 w-4" />
          New
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onSelect={() => router.push("/create-meeting?type=instant")}>
          Start an instant meeting
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/create-meeting?type=scheduled")}>
          Schedule a meeting
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RailLink({
  href,
  label,
  icon: Icon,
  active = false,
}: {
  href: string;
  label: string;
  icon: typeof Video;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px]",
        active
          ? "bg-[#c2e7ff] font-medium text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff]"
          : "text-[#444746] hover:bg-[#f0f4f9] dark:text-[#c4c7c5] dark:hover:bg-white/10",
      )}
    >
      <Icon className="h-5 w-5" aria-hidden />
      {label}
    </Link>
  );
}

function IconLink({
  href,
  label,
  children,
  className,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "rounded-full p-2 text-[#444746] hover:bg-[#f0f4f9] dark:text-[#c4c7c5] dark:hover:bg-white/10",
        className,
      )}
    >
      {children}
    </Link>
  );
}

function EmptyDayArt() {
  return (
    <svg
      width="220"
      height="120"
      viewBox="0 0 220 120"
      aria-hidden
      className="text-[#1f1f1f] dark:text-[#e8eaed]"
    >
      <path
        d="M18 92c18-28 34-28 48 0"
        fill="none"
        stroke="#f4b6c8"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M28 86h36" stroke="#f4b6c8" strokeWidth="8" strokeLinecap="round" />
      <rect x="78" y="58" width="36" height="28" rx="8" fill="#f6c945" />
      <path
        d="M86 58c2-14 18-14 22 0"
        fill="none"
        stroke="#e8eaed"
        strokeWidth="3"
        className="dark:stroke-[#5f6368]"
      />
      <path d="M132 28l8 52" stroke="#f6c945" strokeWidth="8" strokeLinecap="round" />
      <path d="M124 24c10 2 16 8 16 8" fill="none" stroke="#9aa0a6" strokeWidth="2" />
      <rect
        x="150"
        y="46"
        width="52"
        height="40"
        rx="8"
        fill="none"
        stroke="#f4b6c8"
        strokeWidth="6"
      />
      <path d="M162 62h28M162 72h18" stroke="#9aa0a6" strokeWidth="3" strokeLinecap="round" />
      <circle cx="196" cy="22" r="8" fill="#f6c945" />
    </svg>
  );
}
