"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Hand,
  MessageSquare,
  Mic,
  MoreHorizontal,
  PhoneOff,
  ScreenShare,
  Users,
  Video,
} from "lucide-react";

const participants = [
  { id: "a", name: "Alice", handle: "alice.near", initials: "A", tone: "bg-[#3d4f46]", speaking: true },
  { id: "b", name: "Bob", handle: "bob.near", initials: "B", tone: "bg-[#2a2e33]", speaking: false },
  { id: "c", name: "Carol", handle: "carol.near", initials: "C", tone: "bg-[#3a4550]", speaking: false },
  { id: "d", name: "Dave", handle: "dave.near", initials: "D", tone: "bg-[#2f3438]", speaking: false },
  { id: "e", name: "Eve", handle: "eve.near", initials: "E", tone: "bg-[#36403c]", speaking: false },
] as const;

const ACTIVE_SPEAKER = participants[0];

export function ProductShowcase() {
  const reduceMotion = useReducedMotion();
  const active = ACTIVE_SPEAKER;

  return (
    <motion.div
      className="relative mx-auto w-full max-w-[980px]"
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
    >
      {/* Soft mint field behind the product — near.com style wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-[8%] -top-[12%] bottom-[18%] -z-10 rounded-[40%] bg-[radial-gradient(ellipse_at_center,hsl(158_100%_46%/0.32)_0%,hsl(158_70%_90%/0.25)_35%,transparent_70%)] blur-2xl"
      />

      <div className="overflow-hidden rounded-[20px] border border-[#d4d4d4] bg-[#fafafa] dark:border-white/10 dark:bg-[#141414]">
        {/* App chrome */}
        <div className="flex items-center justify-between border-b border-[#e5e5e5] bg-white px-4 py-2.5 dark:border-white/10 dark:bg-[#1a1a1a]">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5e5] dark:bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5e5] dark:bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5e5] dark:bg-white/15" />
            </div>
            <div className="hidden h-4 w-px bg-[#e5e5e5] sm:block dark:bg-white/10" />
            <p className="text-[13px] font-medium tracking-tight text-[#171717] dark:text-white/90">
              Q4 Planning Sync
            </p>
          </div>
          <div className="flex items-center gap-3 text-[12px] text-[#737373]">
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[hsl(var(--near-brand))] opacity-40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[hsl(var(--near-brand))]" />
              </span>
              Live
            </span>
            <span className="hidden font-mono text-[11px] tracking-wide sm:inline">7FH3K-9DLS</span>
          </div>
        </div>

        <div className="grid bg-[#0c0c0c] lg:grid-cols-[1fr_240px]">
          {/* Stage */}
          <div className="flex min-h-[340px] flex-col p-3 sm:min-h-[400px] sm:p-4">
            {/* Active speaker */}
            <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl bg-[#161916]">
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_30%,rgba(0,236,151,0.08),transparent_55%)]"
              />
              <div className="relative flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10">
                <div
                  className={`relative flex h-28 w-28 items-center justify-center rounded-full text-3xl font-medium text-white/90 sm:h-32 sm:w-32 ${active.tone} ring-[1.5px] ring-[hsl(var(--near-brand))] ring-offset-4 ring-offset-[#161916]`}
                >
                  {active.initials}
                  <span className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-end gap-0.5">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.span
                        key={i}
                        className="w-0.5 rounded-full bg-[hsl(var(--near-brand))]"
                        animate={
                          reduceMotion
                            ? { height: 6 }
                            : { height: [4, 12, 5, 14, 4] }
                        }
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          delay: i * 0.08,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </span>
                </div>
                <div className="text-center">
                  <p className="text-[15px] font-medium text-white">{active.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-white/40">{active.handle}</p>
                </div>
              </div>

              {/* Filmstrip */}
              <div className="relative z-10 flex gap-2 overflow-x-auto border-t border-white/[0.06] p-2.5">
                {participants.slice(1).map((p) => (
                  <div
                    key={p.id}
                    className={`relative flex h-[72px] w-[104px] shrink-0 flex-col justify-end overflow-hidden rounded-xl ${p.tone} sm:h-[80px] sm:w-[118px]`}
                  >
                    <div className="absolute inset-0 flex items-center justify-center text-lg font-medium text-white/70">
                      {p.initials}
                    </div>
                    <div className="relative flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-6">
                      <span className="truncate text-[10px] font-medium text-white/85">{p.name}</span>
                      <Mic className="h-2.5 w-2.5 text-white/35" />
                    </div>
                  </div>
                ))}
                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl border border-dashed border-white/15 text-[12px] text-white/40 sm:h-[80px]">
                  +2
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="mt-3 flex items-center justify-between gap-2 px-1">
              <p className="hidden text-[11px] text-white/35 sm:block">5 of 7 on video</p>
              <div className="mx-auto flex items-center gap-1.5 sm:mx-0">
                {[
                  { icon: Mic, label: "Mute" },
                  { icon: Video, label: "Camera" },
                  { icon: ScreenShare, label: "Share" },
                  { icon: Hand, label: "Hand" },
                  { icon: Users, label: "People" },
                  { icon: MessageSquare, label: "Chat" },
                  { icon: MoreHorizontal, label: "More" },
                ].map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-white/80 transition-colors hover:bg-white/[0.14]"
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                ))}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  className="ml-1 flex h-9 items-center gap-1.5 rounded-full bg-[#e52f28] px-3.5 text-[12px] font-medium text-white"
                >
                  <PhoneOff className="h-3.5 w-3.5" strokeWidth={2} />
                  Leave
                </button>
              </div>
              <div className="hidden w-[88px] sm:block" />
            </div>
          </div>

          {/* Side panel — quiet notes, not glowing AI chrome */}
          <aside className="hidden border-l border-white/[0.06] bg-[#111111] p-4 lg:block">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium tracking-wide text-white/50">Meeting notes</p>
              <span className="text-[10px] text-white/30">Auto</span>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/30">
                  Summary
                </p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/65">
                  Aligned on Q4 priorities. Budget review moves to Friday; Alice owns the NEAR
                  integration checklist.
                </p>
              </div>

              <div className="h-px bg-white/[0.06]" />

              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/30">
                  Action items
                </p>
                <ul className="mt-2.5 space-y-2.5">
                  {[
                    { text: "Finalize budget draft", who: "carol.near" },
                    { text: "Ship wallet sign-in QA", who: "alice.near" },
                  ].map((item) => (
                    <li key={item.text} className="flex gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[hsl(var(--near-brand))]" />
                      <div>
                        <p className="text-[12.5px] text-white/75">{item.text}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-white/30">{item.who}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="h-px bg-white/[0.06]" />

              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/30">
                  Attendance
                </p>
                <p className="mt-2 text-[12.5px] text-white/55">
                  7 joined · optional on-chain record available after the call
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </motion.div>
  );
}
