"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Mic, MicOff, Square, TriangleAlert, X } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { clsx } from "@/lib/clsx";
import { phaseHint, phaseLabel, useAssistant } from "./ElevenLabsConversation";
import {
  AssistantOrb,
  Composer,
  LevelMeter,
  MicrophonePicker,
  ModeToggle,
  StatusChip,
  SuggestedPrompts,
  Transcript,
} from "./AssistantVisuals";

/**
 * The assistant's home on the page. It sits directly under the hero and is
 * always present; the floating widget is only a remote control for the very
 * same session.
 *
 * One focal point per mode: in text mode the transcript *is* the panel and the
 * composer is the way in; in voice mode the orb leads and one signal-blue button
 * starts the call.
 */

const EASE = [0.16, 1, 0.3, 1] as const;

const reveal: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

export function AISection() {
  const reduced = useReducedMotion();
  const {
    mode,
    phase,
    active,
    isMuted,
    error,
    messages,
    start,
    stop,
    toggleMute,
    dismissError,
  } = useAssistant();

  const connecting = phase === "connecting" || phase === "permission";
  const isVoice = mode === "voice";

  const stageMotion = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.28, ease: EASE },
      };

  return (
    <section
      id="ai-assistant"
      data-section="ai-assistant"
      aria-labelledby="ai-assistant-title"
      className="section-pad relative mx-auto max-w-[100rem] scroll-mt-24 overflow-hidden py-20 md:py-28"
    >
      {/* masthead */}
      <motion.div
        variants={reduced ? undefined : reveal}
        initial={reduced ? undefined : "hidden"}
        whileInView={reduced ? undefined : "show"}
        viewport={{ once: true, amount: 0.6 }}
        className="relative mb-10 flex items-center gap-4"
      >
        <h2
          id="ai-assistant-title"
          className="font-display text-2xl font-semibold tracking-[-0.015em] text-fg sm:text-3xl"
        >
          AI assistant
        </h2>
        <span className="h-px flex-1 bg-border-subtle" />
      </motion.div>

      <div className="relative grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* ---------- the pitch ---------- */}
        <motion.div
          variants={reduced ? undefined : stagger}
          initial={reduced ? undefined : "hidden"}
          whileInView={reduced ? undefined : "show"}
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.h3
            variants={reduced ? undefined : reveal}
            className="font-display text-3xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]"
          >
            Don&apos;t read the CV.{" "}
            <span className="text-signal">Interview it.</span>
          </motion.h3>

          <motion.p
            variants={reduced ? undefined : reveal}
            className="mt-5 max-w-lg text-base leading-[1.7] text-muted text-pretty"
          >
            I gave an agent everything on this page: the projects, the stack,
            the Erasmus semester in Brugge, what I&apos;m looking for next. Ask
            it anything you&apos;d ask me in a first call. Talk out loud, or
            type if you&apos;d rather keep it quiet.
          </motion.p>

          <motion.p
            variants={reduced ? undefined : reveal}
            className="mt-8 max-w-md border-t border-border-subtle pt-4 font-mono text-[11px] leading-relaxed text-subtle"
          >
            Runs on ElevenLabs Conversational AI. Voice goes over WebRTC and
            asks for microphone access first. Text mode never touches your mic.
          </motion.p>
        </motion.div>

        {/* ---------- the console ---------- */}
        <motion.div
          initial={reduced ? undefined : { opacity: 0, y: 28, scale: 0.98 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="relative flex flex-col overflow-hidden rounded-[22px] glass-strong shadow-[0_50px_90px_-60px_var(--shadow-color)]"
        >
          <span aria-hidden className="ai-panel-grid pointer-events-none absolute inset-0" />

          {/* header: who you're talking to, what it's doing, how */}
          <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <AssistantOrb size={32} />
              <div className="min-w-0">
                <p className="font-display text-[15px] font-semibold leading-tight tracking-tight">
                  Duru&apos;s agent
                </p>
                <StatusChip className="mt-1" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AnimatePresence>
                {active && !isVoice && (
                  <motion.button
                    initial={reduced ? undefined : { opacity: 0, scale: 0.9 }}
                    animate={reduced ? undefined : { opacity: 1, scale: 1 }}
                    exit={reduced ? undefined : { opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    onClick={stop}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle px-3 py-1.5 text-xs font-medium text-muted transition-[transform,border-color,color] duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:text-fg active:scale-[0.97]"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    End chat
                  </motion.button>
                )}
              </AnimatePresence>
              <ModeToggle />
            </div>
          </div>

          {/* the stage */}
          <div className="relative px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
            <AnimatePresence mode="wait" initial={false}>
              {isVoice ? (
                <motion.div
                  key="voice"
                  {...stageMotion}
                  className="flex flex-col items-center"
                >
                  <AssistantOrb size={120} className="mt-2" />
                  <p className="mt-5 font-display text-xl font-semibold tracking-tight">
                    {phaseLabel(phase, mode)}
                  </p>
                  <p className="mt-1.5 min-h-5 max-w-xs text-center text-sm text-muted text-pretty">
                    {phaseHint(phase, isMuted, mode)}
                  </p>
                  <LevelMeter className="mt-3 w-full max-w-xs" />

                  {/* controls */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={active ? stop : start}
                      disabled={connecting}
                      className={clsx(
                        "group inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold transition-[transform,opacity,background-color,border-color] duration-300 hover:-translate-y-0.5 active:scale-[0.97] disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0",
                        active
                          ? "border border-border-strong bg-surface-2 text-fg"
                          : "bg-signal-fill text-on-signal"
                      )}
                    >
                      {active ? (
                        <>
                          <Square className="h-4 w-4 fill-current" />
                          End conversation
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
                          {connecting ? "Connecting…" : "Start voice conversation"}
                        </>
                      )}
                    </button>

                    <AnimatePresence>
                      {active && (
                        <motion.button
                          initial={reduced ? undefined : { opacity: 0, scale: 0.9 }}
                          animate={reduced ? undefined : { opacity: 1, scale: 1 }}
                          exit={reduced ? undefined : { opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.25, ease: EASE }}
                          onClick={toggleMute}
                          aria-pressed={isMuted}
                          className="inline-flex items-center gap-2 rounded-full border border-border-subtle px-4 py-3 text-sm font-medium text-muted transition-[transform,border-color,color] duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:text-fg active:scale-[0.97]"
                        >
                          {isMuted ? (
                            <MicOff className="h-4 w-4 text-aegean" />
                          ) : (
                            <Mic className="h-4 w-4 text-signal" />
                          )}
                          {isMuted ? "Unmute" : "Mute"}
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Live captions: useful with the sound off, and the only way
                      to follow along if the agent's audio ever drops. */}
                  {(active || messages.length > 0) && (
                    <Transcript
                      captions
                      className="mt-6 h-36 w-full rounded-2xl border border-border-subtle bg-bg-2/40 p-3.5"
                      emptyHint="Live captions of what you both say appear here."
                    />
                  )}
                  <MicrophonePicker className="mt-3" collapsible />
                </motion.div>
              ) : (
                <motion.div key="text" {...stageMotion} className="flex flex-col">
                  <Transcript
                    className="h-[22rem] sm:h-[26rem]"
                    emptyState={
                      <div className="m-auto flex max-w-md flex-col items-center px-2 text-center">
                        <p className="font-display text-xl font-semibold tracking-tight text-balance">
                          Ask what you&apos;d ask Duru in a first call.
                        </p>
                        <p className="mt-2 text-sm text-muted text-pretty">
                          Pick a question or type your own. The chat starts
                          the moment you send.
                        </p>
                        <SuggestedPrompts className="mt-6" />
                      </div>
                    }
                  />
                  <Composer className="mt-4" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={reduced ? undefined : { opacity: 0, height: 0 }}
                  animate={reduced ? undefined : { opacity: 1, height: "auto" }}
                  exit={reduced ? undefined : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="overflow-hidden"
                >
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-3 rounded-2xl border border-danger/25 bg-danger/[0.07] p-4"
                  >
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                    <p className="flex-1 text-sm leading-relaxed text-muted text-pretty">
                      {error}
                    </p>
                    <button
                      onClick={dismissError}
                      aria-label="Dismiss error"
                      className="-m-1 rounded-full p-1 text-subtle transition-colors hover:text-fg"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
