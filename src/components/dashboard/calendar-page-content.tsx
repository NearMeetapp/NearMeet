"use client";

import * as React from "react";
import { CalendarDays, RefreshCw } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { UpcomingMeetingsCard } from "@/components/dashboard/upcoming-meetings-card";
import { EmptyState } from "@/components/common/empty-state";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUpcomingMeetingsQuery } from "@/hooks/queries/use-meetings-query";

export function CalendarPageContent() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const { data: upcoming = [], isLoading } = useUpcomingMeetingsQuery();

  const todayMeetings = upcoming.filter((m) => {
    if (!m.scheduledAt) return false;
    const d = new Date(m.scheduledAt);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  });

  const recurring = upcoming.filter((m) => m.name.toLowerCase().includes("standup") || m.name.toLowerCase().includes("weekly"));

  return (
    <div className="page-container space-y-8 py-6 md:py-8">
      <DashboardHeader
        title="Calendar"
        description="View and manage your scheduled meetings"
      />

      <Tabs defaultValue="month">
        <TabsList>
          <TabsTrigger value="month">Month View</TabsTrigger>
          <TabsTrigger value="week">Week View</TabsTrigger>
        </TabsList>

        <TabsContent value="month" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card variant="glass" className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  Calendar
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>
            <div className="space-y-6">
              <Card variant="glass">
                <CardHeader>
                  <CardTitle className="text-base">Today&apos;s Meetings</CardTitle>
                  <CardDescription>{todayMeetings.length} scheduled</CardDescription>
                </CardHeader>
                <CardContent>
                  {todayMeetings.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No meetings today</p>
                  ) : (
                    <ul className="space-y-2">
                      {todayMeetings.map((m) => (
                        <li key={m.id} className="rounded-lg border p-2 text-sm">
                          {m.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
              <Card variant="glass">
                <CardHeader>
                  <CardTitle className="text-base">Calendar Sync</CardTitle>
                  <CardDescription>Connect external calendars</CardDescription>
                </CardHeader>
                <CardContent>
                  <EmptyState
                    icon={RefreshCw}
                    title="Coming soon"
                    description="Google Calendar and Outlook sync will be available in a future release."
                    className="py-4"
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="week" className="mt-6">
          <UpcomingMeetingsCard meetings={upcoming} loading={isLoading} />
        </TabsContent>
      </Tabs>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="text-base">Recurring Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            {recurring.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recurring meetings</p>
            ) : (
              <ul className="space-y-2">
                {recurring.map((m) => (
                  <li key={m.id} className="rounded-lg border p-3 text-sm">{m.name}</li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="text-base">Upcoming Invitations</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">No pending invitations</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
