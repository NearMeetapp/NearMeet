import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "For individuals and small teams getting started.",
    features: [
      "Unlimited 1:1 meetings",
      "40-minute group meetings",
      "HD video & screen share",
      "Wallet sign-in",
      "Basic AI summaries",
    ],
    cta: "Get started",
    href: "/auth/loading",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "per host / month",
    description: "For teams that need AI intelligence and longer meetings.",
    features: [
      "Unlimited meeting duration",
      "Full AI suite (transcripts, action items, search)",
      "Cloud recording",
      "Calendar & email invites",
      "Priority support",
    ],
    cta: "Start Pro trial",
    href: "/auth/loading?redirect=/dashboard",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "contact us",
    description: "For organizations requiring on-chain verification at scale.",
    features: [
      "Everything in Pro",
      "On-chain meeting verification",
      "SSO & workspace admin",
      "Dedicated support",
      "Custom SLA",
    ],
    cta: "Contact sales",
    href: "/about",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <section className="marketing-section py-12 md:py-20">
      <div className="marketing-container">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="marketing-heading text-3xl sm:text-4xl">Simple, transparent pricing</h1>
          <p className="marketing-subheading mx-auto">
            Start free. Upgrade when you need AI intelligence, recording, or on-chain verification.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              variant="elevated"
              className={cn(
                "flex flex-col",
                plan.highlighted && "border-[hsl(var(--near-brand)/0.4)] shadow-md ring-1 ring-[hsl(var(--near-brand)/0.2)]",
              )}
            >
              <CardHeader>
                {plan.highlighted && (
                  <span className="mb-2 w-fit rounded-full bg-[hsl(var(--near-brand)/0.1)] px-3 py-0.5 text-xs font-medium text-[hsl(var(--near-brand))]">
                    Most popular
                  </span>
                )}
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
                  <span className="ml-2 text-sm text-muted-foreground">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  asChild
                  className={cn("w-full", plan.highlighted && "bg-[hsl(var(--near-brand))] hover:bg-[hsl(var(--near-brand)/0.9)]")}
                  variant={plan.highlighted ? "default" : "outline"}
                >
                  <Link href={plan.href}>{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
