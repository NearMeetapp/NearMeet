"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

import {
  MeetingEntryHub,
  ProductShowcase,
  WhyNearMeet,
} from "@/components/marketing";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      {/* Hero — one composition: brand, line, CTA, product */}
      <section className="relative overflow-hidden pb-6 pt-14 md:pb-10 md:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_70%_at_50%_-10%,hsl(158_100%_46%/0.18),transparent_55%)]"
        />
        <div className="marketing-container">
          <motion.div
            className="mx-auto max-w-[38rem] text-center"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="type-eyebrow">nearmeet</p>
            <h1 className="type-display mt-5">
              Your meetings,
              <br />
              onchain when it matters.
            </h1>
            <p className="type-lede mx-auto mt-5 max-w-md">
              HD video with wallet sign-in, live notes, and optional NEAR verification — ready in
              seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="type-cta h-11 rounded-[10px] bg-[#171717] px-6 text-white hover:bg-black dark:bg-white dark:text-[#171717] dark:hover:bg-white/90"
              >
                <Link href="/auth/loading?redirect=/create-meeting%3Ftype%3Dinstant">
                  Create account
                </Link>
              </Button>
              <Link
                href="/features"
                className="type-cta inline-flex h-11 items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
              >
                How it works
              </Link>
            </div>
          </motion.div>

          <div className="mt-12 md:mt-16">
            <ProductShowcase />
          </div>
        </div>
      </section>

      {/* Entry — interaction surface */}
      <section className="border-t border-border/70 py-16 md:py-20">
        <div className="marketing-container">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="type-heading">Start in one place</h2>
            <p className="type-body mt-2">
              New room, join with a code, or look up a verified meeting.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-3xl">
            <MeetingEntryHub />
          </div>
        </div>
      </section>

      <WhyNearMeet />

      {/* Quiet infrastructure statement — no icon cards */}
      <section className="near-dark-band py-20 md:py-28">
        <div className="marketing-container">
          <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[1.1fr_0.9fr] md:items-end md:gap-16">
            <div>
              <p className="type-eyebrow text-[hsl(var(--near-brand))]">Infrastructure</p>
              <h2 className="type-title mt-3 text-white">
                Built on the same open stack teams already trust.
              </h2>
            </div>
            <p className="type-body text-white/55 md:pb-1">
              LiveKit for realtime media. NEAR for identity and optional proofs. Your room stays
              fast; verification stays optional — never in the way of the call.
            </p>
          </div>
          <dl className="mx-auto mt-14 grid max-w-5xl gap-8 border-t border-white/10 pt-10 sm:grid-cols-3">
            {[
              { label: "Media", value: "LiveKit WebRTC" },
              { label: "Identity", value: "NEAR wallet" },
              { label: "Proof", value: "Optional on-chain" },
            ].map((row) => (
              <div key={row.label}>
                <dt className="type-label text-white/35">{row.label}</dt>
                <dd className="mt-2 text-[15px] font-medium tracking-[-0.015em] text-white">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Closing */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_80%_at_50%_100%,hsl(158_100%_46%/0.22),transparent_60%)]"
        />
        <div className="marketing-container text-center">
          <h2 className="type-title mx-auto max-w-xl">Your account is seconds away.</h2>
          <p className="type-body mx-auto mt-4 max-w-sm">
            No email. No KYC. Connect a wallet and you’re in.
          </p>
          <Button
            asChild
            size="lg"
            className="type-cta mt-8 h-11 rounded-[10px] bg-[#171717] px-7 text-white hover:bg-black dark:bg-[hsl(var(--near-brand))] dark:text-[#171717] dark:hover:brightness-95"
          >
            <Link href="/auth/loading">Sign in with NEAR</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
