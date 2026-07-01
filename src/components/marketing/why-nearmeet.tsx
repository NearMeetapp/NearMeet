import { Bot, ShieldCheck, Wallet } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const pillars = [
  {
    icon: ShieldCheck,
    title: "Verifiable meetings",
    description:
      "Optionally register meeting metadata on NEAR for tamper-evident records. Prove who hosted and when — without replacing your workflow.",
    accent: "text-[hsl(var(--near-brand))]",
    bg: "bg-[hsl(var(--near-brand)/0.1)]",
  },
  {
    icon: Bot,
    title: "AI intelligence",
    description:
      "Automatic summaries, transcripts, action items, and semantic search. Turn every meeting into clear outcomes, not forgotten notes.",
    accent: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Wallet,
    title: "Wallet identity",
    description:
      "Sign in with your NEAR wallet — no passwords to manage. Your account is your wallet address, shown like a professional profile.",
    accent: "text-foreground",
    bg: "bg-muted",
  },
];

export function WhyNearMeet() {
  return (
    <section className="marketing-section bg-muted/30">
      <div className="marketing-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Why teams choose NearMeet
          </h2>
          <p className="mt-3 text-muted-foreground">
            Professional video with proof and intelligence — not another generic conferencing app.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} variant="elevated" className="elevated-card-interactive">
                <CardHeader>
                  <div
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-lg ${pillar.bg} ${pillar.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-xl">{pillar.title}</CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    {pillar.description}
                  </CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
