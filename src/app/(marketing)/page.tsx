import Link from "next/link";

import {
  MeetingEntryHub,
  ProductShowcase,
  WhyNearMeet,
} from "@/components/marketing";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <>
      <section className="marketing-section pb-8 pt-12 md:pt-20">
        <div className="marketing-container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="trust-pill mx-auto mb-6">
              HD video · AI summaries · Optional on-chain verification
            </p>
            <h1 className="marketing-heading">
              Video meetings with proof and intelligence
            </h1>
            <p className="marketing-subheading mx-auto">
              Professional conferencing for teams that want clarity — who joined, what was
              decided, and optional tamper-evident records on NEAR.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="bg-[hsl(var(--near-brand))] hover:bg-[hsl(var(--near-brand)/0.9)]">
                <Link href="/auth/loading?redirect=/create-meeting%3Ftype%3Dinstant">
                  Get started free
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/features">See how it works</Link>
              </Button>
            </div>
          </div>

          <div className="mt-14">
            <MeetingEntryHub />
          </div>
        </div>
      </section>

      <section className="marketing-section pt-0">
        <div className="marketing-container">
          <ProductShowcase />
        </div>
      </section>

      <WhyNearMeet />

      <section className="marketing-section">
        <div className="marketing-container text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Ready to meet with clarity?</h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Sign in with your NEAR wallet and start your first meeting in under a minute.
          </p>
          <Button asChild size="lg" className="mt-8 bg-[hsl(var(--near-brand))] hover:bg-[hsl(var(--near-brand)/0.9)]">
            <Link href="/auth/loading">Sign in with NEAR wallet</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
