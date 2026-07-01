"use client";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function SettingsPage() {
  return (
    <div className="page-container space-y-8 py-6 md:py-8">
      <DashboardHeader
        title="Settings"
        description="Preferences, notifications, and appearance"
      />

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6 space-y-4">
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base">Meeting Defaults</CardTitle>
              <CardDescription>Default settings for new meetings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="camera-default">Camera on by default</Label>
                <Switch id="camera-default" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="mic-default">Microphone on by default</Label>
                <Switch id="mic-default" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="lobby-default">Enable waiting room</Label>
                <Switch id="lobby-default" defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base">Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-notif">Email notifications</Label>
                <Switch id="email-notif" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="meeting-reminders">Meeting reminders</Label>
                <Switch id="meeting-reminders" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="wallet-events">Wallet events</Label>
                <Switch id="wallet-events" defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="mt-6">
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base">Theme</CardTitle>
              <CardDescription>Toggle between light and dark mode</CardDescription>
            </CardHeader>
            <CardContent>
              <ThemeToggle />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
