"use client";

import { motion, useReducedMotion } from "framer-motion";

const pillars = [
  {
    num: "01",
    title: "Verifiable when you need it",
    description:
      "Register meeting metadata on NEAR for tamper-evident records — who hosted, who joined, and when — without changing how you meet.",
  },
  {
    num: "02",
    title: "Outcomes, not just recordings",
    description:
      "Live notes, summaries, and action items stay beside the room so decisions don’t disappear when the call ends.",
  },
  {
    num: "03",
    title: "Identity that is your wallet",
    description:
      "Sign in with NEAR. No passwords, no email gate. Your account is your address — shown like a professional profile.",
  },
];

export function WhyNearMeet() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-t border-border/70 bg-[#fafafa] py-20 dark:bg-[#0a0a0a] md:py-28">
      <div className="marketing-container">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-lg">
            <h2 className="type-heading">Why teams stay with NearMeet</h2>
            <p className="type-body mt-3">
              Professional video first. Proof and intelligence when they earn their place.
            </p>
          </div>

          <ol className="mt-14 divide-y divide-border/80 border-y border-border/80">
            {pillars.map((pillar, i) => (
              <motion.li
                key={pillar.num}
                className="grid gap-4 py-8 sm:grid-cols-[4.5rem_1fr_1.4fr] sm:gap-8 sm:py-10"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="font-mono text-[12px] font-medium tracking-[0.04em] text-[hsl(var(--near-brand))]">
                  {pillar.num}
                </span>
                <h3 className="type-subhead">{pillar.title}</h3>
                <p className="type-body">{pillar.description}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
