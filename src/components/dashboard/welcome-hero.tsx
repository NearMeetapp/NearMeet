"use client";

import { motion, useReducedMotion } from "framer-motion";

interface WelcomeHeroProps {
  name: string;
}

export function WelcomeHero({ name }: WelcomeHeroProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border/60 bg-card p-6 shadow-sm md:p-8"
      aria-label="Welcome"
    >
      <p className="text-sm font-medium text-muted-foreground">Welcome back</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
        Hello, {name}
      </h1>
      <p className="mt-2 max-w-lg text-muted-foreground">
        Start, join, or schedule a meeting — your verified workspace is ready.
      </p>
    </motion.section>
  );
}
