import Link from "next/link";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export default function AboutPage() {
  return (
    <section className="marketing-section py-12 md:py-20">
      <div className="marketing-container max-w-3xl">
        <h1 className="marketing-heading text-3xl sm:text-4xl">About NearMeet</h1>
        <p className="marketing-subheading mt-4">
          {siteConfig.description}
        </p>

        <div className="mt-12 space-y-8 text-muted-foreground">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Our mission</h2>
            <p className="mt-2 leading-relaxed">
              Video meetings should leave a clear record — not scattered notes and forgotten
              decisions. NearMeet combines HD video conferencing with AI intelligence and optional
              on-chain verification so teams can meet, decide, and prove what happened.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">Built on proven technology</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 leading-relaxed">
              <li>LiveKit for real-time HD video and WebRTC</li>
              <li>NEAR Protocol for optional wallet auth and on-chain verification</li>
              <li>OpenAI for meeting summaries, transcripts, and action items</li>
              <li>PostgreSQL and Next.js for a production-grade backend</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">Open source friendly</h2>
            <p className="mt-2 leading-relaxed">
              NearMeet is designed for teams in the NEAR ecosystem and beyond. Wallet sign-in is
              our default — but every core feature works without on-chain registration if you
              prefer a traditional workflow.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Button asChild className="bg-[hsl(var(--near-brand))] hover:bg-[hsl(var(--near-brand)/0.9)]">
            <Link href="/auth/loading">Get started</Link>
          </Button>
          <Button asChild variant="outline">
            <a href={siteConfig.links.github} target="_blank" rel="noopener noreferrer">
              View on GitHub
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
