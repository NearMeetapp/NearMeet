import Link from "next/link";
import {
  Bot,
  Calendar,
  MessageSquare,
  Mic,
  ShieldCheck,
  Users,
  Video,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Video,
    title: "HD video meetings",
    description: "LiveKit-powered WebRTC with screen share, recording, and gallery layouts.",
  },
  {
    icon: Bot,
    title: "AI meeting intelligence",
    description: "Summaries, transcripts, action items, and semantic search across meetings.",
  },
  {
    icon: ShieldCheck,
    title: "On-chain verification",
    description: "Optional NEAR registration for tamper-evident meeting metadata and attendance.",
  },
  {
    icon: Wallet,
    title: "Wallet sign-in",
    description: "No passwords — authenticate with MyNearWallet, HERE, Sender, Meteor, or Nightly.",
  },
  {
    icon: Calendar,
    title: "Scheduling & calendar",
    description: "Schedule meetings, send invites, RSVP, and export to Google, Outlook, or ICS.",
  },
  {
    icon: MessageSquare,
    title: "In-meeting collaboration",
    description: "Chat, reactions, raise hand, waiting room, and host moderation controls.",
  },
  {
    icon: Users,
    title: "Workspaces & teams",
    description: "Organize meetings by workspace with roles, analytics, and activity feeds.",
  },
  {
    icon: Mic,
    title: "Recording & diagnostics",
    description: "Cloud recording, network quality panels, and keyboard shortcuts.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section className="marketing-section pb-8 pt-12">
        <div className="marketing-container">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="marketing-heading text-3xl sm:text-4xl">Everything you need to meet well</h1>
            <p className="marketing-subheading mx-auto">
              NearMeet combines professional video with AI intelligence and optional blockchain
              verification — one platform, no compromises.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} variant="elevated" className="elevated-card-interactive">
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">{feature.title}</CardTitle>
                    <CardDescription className="leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="marketing-section bg-muted/30 pt-0">
        <div className="marketing-container text-center">
          <h2 className="text-2xl font-semibold">Try it yourself</h2>
          <p className="mt-2 text-muted-foreground">Start a meeting or join with a code — no credit card required.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/auth/loading?redirect=/create-meeting%3Ftype%3Dinstant">Start meeting</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Join with code</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
