"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  AudioLines,
  ChevronDown,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  TriangleAlert,
  Waves,
} from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { clsx } from "@/lib/clsx";
import {
  phaseTag,
  useAssistant,
  type AssistantMode,
  type AssistantPhase,
  type ChatMessage,
} from "./ElevenLabsConversation";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Openers that give a visitor who doesn't know what to ask somewhere to start. */
const PROMPTS = [
  "What did you build with PyTorch?",
  "Tell me about the Bimar IT internship.",
  "Why a master's in AI for resource management?",
  "When can you start, and where?",
];

/**
 * Shared chrome for the assistant — the reactive orb, the status lamps and the
 * level meter. Both the showcase section and the floating widget render these,
 * so a visitor who starts a conversation in one and continues in the other sees
 * exactly the same instrument.
 */

/** Raw volumes sit low; this lifts them into a range that reads on screen. */
const LEVEL_GAIN = 2.2;

/**
 * Subscribes a motion value to the live conversation level. Returns a spring so
 * the orb glides between frames instead of jittering on every rAF tick.
 */
function useLevel() {
  const { active, getLevel } = useAssistant();
  const reduced = useReducedMotion();
  const level = useMotionValue(0);
  const smooth = useSpring(level, { stiffness: 240, damping: 24, mass: 0.35 });

  useEffect(() => {
    if (!active || reduced) {
      level.set(0);
      return;
    }
    let frame = 0;
    const tick = () => {
      level.set(Math.min(1, getLevel() * LEVEL_GAIN));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, reduced, getLevel, level]);

  return smooth;
}

/** The accent each phase paints itself in. */
function phaseColor(phase: AssistantPhase): string {
  switch (phase) {
    case "speaking":
      return "var(--aegean)";
    case "listening":
      return "var(--signal)";
    case "connecting":
    case "permission":
      return "var(--signal)";
    case "error":
      return "var(--danger)";
    default:
      return "var(--fg-subtle)";
  }
}

/* ------------------------------------------------------------------ orb --- */

interface OrbProps {
  /** Diameter in pixels. */
  size?: number;
  className?: string;
}

/**
 * A single instrument that reads at a glance: a radar sweep that turns while a
 * session is live, a core that breathes with whoever is talking, and ripples
 * that only fire while the agent answers. Deliberately not a chat bubble.
 */
export function AssistantOrb({ size = 148, className }: OrbProps) {
  const { phase, active, isMuted, mode } = useAssistant();
  const reduced = useReducedMotion();
  const level = useLevel();

  const coreScale = useTransform(level, [0, 1], [1, 1.14]);
  const haloScale = useTransform(level, [0, 1], [0.92, 1.3]);
  const haloOpacity = useTransform(level, [0, 1], [0.28, 0.85]);

  const color = phaseColor(phase);
  const Icon =
    phase === "error"
      ? TriangleAlert
      : phase === "connecting" || phase === "permission"
        ? Loader2
        : phase === "speaking"
          ? Waves
          : mode === "text"
            ? MessageSquareText
            : isMuted && active
              ? MicOff
              : Mic;

  return (
    <div
      className={clsx("relative grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {/* soft halo — the only element that tracks the raw level directly */}
      <motion.span
        className="ai-halo absolute inset-0 rounded-full"
        style={
          reduced
            ? { opacity: active ? 0.4 : 0.2 }
            : { scale: haloScale, opacity: haloOpacity }
        }
      />

      {/* ripples — fire only while the agent has the floor */}
      {!reduced && phase === "speaking" && (
        <>
          <span className="ai-ripple absolute inset-[14%] rounded-full border border-[var(--aegean)]" />
          <span
            className="ai-ripple absolute inset-[14%] rounded-full border border-[var(--aegean)]"
            style={{ animationDelay: "0.85s" }}
          />
        </>
      )}

      {/* radar sweep — turns whenever a session is live */}
      <span
        className={clsx(
          "ai-ring absolute inset-0 rounded-full transition-opacity duration-700",
          active ? "opacity-100" : "opacity-35",
          active && !reduced && "ai-ring--live"
        )}
      />

      {/* core */}
      <motion.span
        style={reduced ? undefined : { scale: coreScale }}
        className="ai-core absolute inset-[13%] grid place-items-center rounded-full"
      >
        <Icon
          className={clsx(
            "transition-colors duration-500",
            phase === "connecting" || phase === "permission" ? "animate-spin" : ""
          )}
          style={{ color, width: size * 0.2, height: size * 0.2 }}
          strokeWidth={1.5}
        />
      </motion.span>

      {/* orbiting spark — a quiet sign of life while idle */}
      {!reduced && (
        <span
          className={clsx(
            "ai-orbit absolute inset-[-3%] rounded-full transition-opacity duration-700",
            active ? "opacity-0" : "opacity-100"
          )}
        >
          <span
            className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full"
            style={{ background: "var(--signal)", boxShadow: "0 0 10px var(--signal)" }}
          />
        </span>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- status chip --- */

/**
 * One lamp, one word. The session state used to be spelled out four times
 * (readout, heading, hint, a row of lamps); this chip is the single place the
 * header says it, and it is the live region for assistive tech.
 */
export function StatusChip({ className }: { className?: string }) {
  const { phase, mode, status } = useAssistant();
  const reduced = useReducedMotion();
  const live = status === "connected";
  const color = phaseColor(phase);

  return (
    <span
      aria-live="polite"
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border border-border-subtle px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300",
        live || phase === "error" ? "text-fg" : "text-subtle",
        className
      )}
    >
      <span aria-hidden className="relative flex h-1.5 w-1.5">
        {live && !reduced && (
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
            style={{ background: color }}
          />
        )}
        <span
          className="relative inline-flex h-1.5 w-1.5 rounded-full transition-colors duration-300"
          style={{ background: color }}
        />
      </span>
      {phaseTag(phase, mode)}
    </span>
  );
}

/* ----------------------------------------------------------------- meter --- */

const BARS = 28;

/**
 * A waveform strip under the orb. Each bar has a fixed profile — tall in the
 * middle, short at the edges — scaled by the live level, so it swells and
 * settles like a real meter instead of dancing randomly.
 */
export function LevelMeter({ className }: { className?: string }) {
  const { active } = useAssistant();
  const level = useLevel();

  return (
    <div
      aria-hidden
      className={clsx("flex h-8 items-center justify-center gap-[3px]", className)}
    >
      {Array.from({ length: BARS }, (_, i) => {
        // Bell-ish profile plus a deterministic wobble so no two bars match.
        const centre = 1 - Math.abs(i - (BARS - 1) / 2) / ((BARS - 1) / 2);
        const profile = 0.25 + centre * 0.75 * (0.7 + 0.3 * Math.sin(i * 2.4));
        return <Bar key={i} level={level} profile={profile} active={active} />;
      })}
    </div>
  );
}

/* ------------------------------------------------------------ mode toggle --- */

const MODES: { id: AssistantMode; label: string; icon: typeof Mic }[] = [
  { id: "voice", label: "Voice", icon: AudioLines },
  { id: "text", label: "Text", icon: MessageSquareText },
];

/**
 * Voice or text — the choice sits above the controls in both surfaces, because
 * it changes what the whole panel is for. Switching ends any live session, so
 * the label says so while one is running.
 */
export function ModeToggle({ className }: { className?: string }) {
  const { mode, setMode, active, voiceSupported } = useAssistant();
  // Unique per instance: the section and the widget each render one, and a
  // shared layoutId would make the pill fly across the page between them.
  const layoutId = useId();

  return (
    <div
      role="group"
      aria-label="Conversation mode"
      className={clsx(
        "inline-flex items-center gap-1 rounded-full border border-border-subtle glass p-1",
        className
      )}
    >
      {MODES.map(({ id, label, icon: Icon }) => {
        const selected = mode === id;
        // The agent can be set to text-only on elevenlabs.io, in which case a
        // voice session connects but never speaks — don't offer a dead end.
        const unavailable = id === "voice" && voiceSupported === false;
        return (
          <button
            key={id}
            onClick={() => setMode(id)}
            aria-pressed={selected}
            disabled={unavailable}
            title={
              unavailable
                ? "This agent is set to text-only in its ElevenLabs settings, so it can't speak yet."
                : active
                  ? "Switching mode ends the current session"
                  : undefined
            }
            className={clsx(
              "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-300",
              unavailable
                ? "cursor-not-allowed text-subtle/45 line-through decoration-subtle/40"
                : selected
                  ? "text-fg"
                  : "text-subtle hover:text-fg"
            )}
          >
            {selected && !unavailable && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 -z-10 rounded-full bg-surface-2 shadow-[inset_0_0_0_1px_var(--border-strong)]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------- mic picker --- */

/**
 * Choose the microphone, and prove it works before trusting it.
 *
 * The test runs entirely locally — no session, no agent — so "she can't hear
 * me" becomes a question you can answer by watching a bar move. Switching the
 * device mid-conversation swaps the input without dropping the call.
 */
export function MicrophonePicker({
  className,
  compact = false,
  collapsible = false,
}: {
  className?: string;
  compact?: boolean;
  /** Tuck the picker behind a "Microphone settings" disclosure. */
  collapsible?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const reduced = useReducedMotion();
  const panelId = useId();
  const { mic } = useAssistant();
  // A failed test is something the visitor must see, so it forces the panel open.
  const forced = Boolean(mic.testError);
  const open = !collapsible || expanded || forced;

  return (
    <div className={clsx("w-full", className)}>
      {collapsible && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className="group mx-auto flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle transition-colors duration-300 hover:text-fg"
        >
          <Mic className="h-3 w-3" />
          Microphone settings
          <ChevronDown
            className={clsx(
              "h-3 w-3 transition-transform duration-300",
              open && "rotate-180"
            )}
          />
        </button>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={reduced || !collapsible ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className={clsx(collapsible && "overflow-hidden")}
          >
            <div className={clsx(collapsible && "pt-2")}>
              <MicrophoneControls compact={compact} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MicrophoneControls({ compact }: { compact: boolean }) {
  const { mic, active } = useAssistant();
  const {
    devices,
    deviceId,
    setDeviceId,
    labelsVisible,
    testing,
    startTest,
    stopTest,
    testError,
  } = mic;

  return (
    <div className="w-full">
      <div className="flex items-center gap-2">
        <div className="ai-select-wrap relative flex min-w-0 flex-1 items-center">
          <Mic className="pointer-events-none absolute left-3 h-3.5 w-3.5 shrink-0 text-subtle" />
          <select
            value={deviceId ?? ""}
            onChange={(e) => setDeviceId(e.target.value || null)}
            aria-label="Microphone"
            className="ai-select w-full min-w-0 truncate rounded-full border border-border-subtle py-2 pl-9 text-xs text-fg transition-[background-color,border-color] duration-300 focus:border-border-strong"
          >
            <option value="">
              {labelsVisible ? "System default" : "Default microphone"}
            </option>
            {devices.map((d, i) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || `Microphone ${i + 1}`}
              </option>
            ))}
          </select>
          <ChevronDown className="ai-select-chevron pointer-events-none absolute right-3 h-3.5 w-3.5 text-subtle" />
        </div>

        {/* Testing while connected would fight the SDK for the device. */}
        {!active && (
          <button
            type="button"
            onClick={testing ? stopTest : startTest}
            aria-pressed={testing}
            className={clsx(
              "shrink-0 rounded-full border px-3 py-2 text-[11px] font-medium transition-[transform,border-color,color] duration-300 hover:-translate-y-0.5 active:scale-95",
              testing
                ? "border-signal/50 text-signal"
                : "border-border-subtle text-muted hover:border-border-strong hover:text-fg"
            )}
          >
            {testing ? "Stop test" : "Test"}
          </button>
        )}
      </div>

      {/* live level from the local test stream */}
      <AnimatePresence>
        {testing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-2.5">
              <TestLevelBar getLevel={mic.getTestLevel} />
              {!compact && (
                <p className="mt-2 text-center text-[11px] text-subtle">
                  Say something. The bar should move.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {testError && (
        <p className="mt-2 text-[11px] leading-relaxed text-danger">
          {testError}
        </p>
      )}

      {!labelsVisible && !testing && !active && !compact && (
        <p className="mt-2 text-[11px] leading-relaxed text-subtle">
          Hit Test to allow access. Your microphones are only named once the
          browser has granted permission.
        </p>
      )}
    </div>
  );
}

/** A single meter driven straight off the test analyser. */
function TestLevelBar({ getLevel }: { getLevel: () => number }) {
  const level = useMotionValue(0);
  const smooth = useSpring(level, { stiffness: 300, damping: 28, mass: 0.3 });
  const width = useTransform(smooth, [0, 1], ["2%", "100%"]);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      level.set(getLevel());
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [getLevel, level]);

  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <motion.div
        style={{ width, background: "var(--signal)" }}
        className="h-full rounded-full"
      />
    </div>
  );
}

/* ------------------------------------------------------------- transcript --- */

/**
 * The running conversation. Shown in text mode; in voice mode the same data is
 * available but the orb carries the state, so callers decide whether to render
 * it.
 */
/** The agent's mark in the transcript — a tiny, static version of the orb. */
function AgentGlyph() {
  return (
    <span
      aria-hidden
      className="ai-core relative grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full"
    >
      <span className="h-1 w-1 rounded-full bg-signal" />
    </span>
  );
}

function AgentLabel() {
  return (
    <div className="mb-1.5 flex items-center gap-2">
      <AgentGlyph />
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">
        Agent
      </span>
    </div>
  );
}

/** Three dots that bob while the answer is on its way. Static when reduced. */
function TypingIndicator() {
  const reduced = useReducedMotion();
  return (
    <div className="self-start" role="status" aria-label="The agent is replying">
      <AgentLabel />
      <div className="flex h-5 items-center gap-1 pl-[26px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={clsx(
              "h-1.5 w-1.5 rounded-full bg-subtle",
              !reduced && "ai-typing-dot"
            )}
            style={reduced ? { opacity: 0.6 } : { animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

function Turn({ message, first }: { message: ChatMessage; first: boolean }) {
  const reduced = useReducedMotion();
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE }}
      className={clsx(isUser ? "self-end max-w-[85%]" : "self-start max-w-[92%]")}
    >
      {isUser ? (
        <p className="rounded-2xl rounded-br-md border border-border-subtle bg-surface-2 px-3.5 py-2 text-sm leading-relaxed text-fg text-pretty">
          {message.text}
        </p>
      ) : (
        <>
          {first && <AgentLabel />}
          <p className="pl-[26px] text-[15px] leading-[1.65] text-fg text-pretty">
            {message.text}
          </p>
        </>
      )}
    </motion.div>
  );
}

/**
 * Openers for a visitor who doesn't know what to ask. One click starts the
 * session (in whichever mode is selected) and puts the question.
 */
export function SuggestedPrompts({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { ask, active, status } = useAssistant();
  // While the handshake runs a second question would be dropped, so wait.
  const busy = active && status !== "connected";
  const prompts = compact ? PROMPTS.slice(0, 2) : PROMPTS;

  return (
    <ul className={clsx("flex flex-wrap justify-center gap-2", className)}>
      {prompts.map((prompt) => (
        <li key={prompt}>
          <button
            type="button"
            onClick={() => ask(prompt)}
            disabled={busy}
            className="group inline-flex items-center gap-2 rounded-full border border-border-subtle glass px-3.5 py-2 text-left text-[13px] text-muted transition-[transform,border-color,color] duration-300 hover:-translate-y-0.5 hover:border-signal/40 hover:text-fg active:scale-[0.97] disabled:cursor-wait disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {prompt}
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-subtle transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * The running conversation, set like an interview transcript: the agent's
 * answers as plain text under a small mark, the visitor's questions as compact
 * bubbles on the right.
 */
export function Transcript({
  className,
  emptyHint = "Ask anything. The answer appears here.",
  emptyState,
  captions = false,
}: {
  className?: string;
  emptyHint?: string;
  /** Replaces the empty hint entirely — e.g. a greeting with prompts. */
  emptyState?: React.ReactNode;
  /** Smaller type, for live captions under the voice orb. */
  captions?: boolean;
}) {
  const { messages, awaitingReply, mode } = useAssistant();
  const scrollRef = useRef<HTMLDivElement>(null);
  // In voice mode the orb already shows who is talking; dots would be noise.
  const typing = awaitingReply && mode === "text";

  // Pin to the newest turn. Scrolling the container directly (rather than
  // `scrollIntoView`) keeps Lenis from dragging the whole page along.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing]);

  const empty = messages.length === 0;

  return (
    <div
      ref={scrollRef}
      role="log"
      aria-live="polite"
      aria-label="Conversation transcript"
      className={clsx(
        "flex flex-col overflow-y-auto overscroll-contain pr-1",
        !empty && "ai-transcript-fade",
        captions ? "gap-2.5 [&_p]:text-[13px]" : "gap-4",
        className
      )}
    >
      {empty ? (
        (emptyState ?? (
          <p className="m-auto max-w-[24ch] text-center text-xs text-subtle text-pretty">
            {emptyHint}
          </p>
        ))
      ) : (
        <>
          {/* Pushes a short conversation to the bottom, like a chat. */}
          <span aria-hidden className="mt-auto" />
          {messages.map((m, i) => (
            <Turn
              key={m.id}
              message={m}
              first={i === 0 || messages[i - 1].role !== m.role}
            />
          ))}
          {typing && <TypingIndicator />}
        </>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- composer --- */

/**
 * The text input. Always live: sending with no session open starts one and
 * queues the question, so typing is itself the way in. It only pauses while a
 * handshake is in flight, when a message would otherwise be dropped.
 */
export function Composer({ className }: { className?: string }) {
  const { ask, status, active } = useAssistant();
  const [text, setText] = useState("");
  const connecting = active && status !== "connected";
  const ready = text.trim().length > 0 && !connecting;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    ask(text);
    setText("");
  }

  return (
    <form
      onSubmit={submit}
      className={clsx(
        "ai-composer relative flex items-center rounded-full border border-border-subtle bg-surface/70 py-1 pl-4 pr-1 transition-colors duration-300 focus-within:border-border-strong",
        className
      )}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={connecting}
        placeholder={
          connecting ? "Connecting…" : "Ask about projects, stack, availability…"
        }
        aria-label="Message the assistant"
        className="min-w-0 flex-1 bg-transparent py-2 text-sm text-fg placeholder:text-subtle disabled:cursor-wait"
      />
      <button
        type="submit"
        disabled={!ready}
        aria-label="Send message"
        className={clsx(
          "grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-300 active:scale-95",
          ready
            ? "bg-signal-fill text-on-signal hover:-translate-y-0.5"
            : "bg-surface-2 text-subtle"
        )}
      >
        {connecting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowUp className="h-4 w-4" />
        )}
      </button>
    </form>
  );
}

function Bar({
  level,
  profile,
  active,
}: {
  level: MotionValue<number>;
  profile: number;
  active: boolean;
}) {
  const height = useTransform(level, [0, 1], [3, 3 + profile * 26]);
  const opacity = useTransform(level, [0, 1], [0.25, 1]);

  return (
    <motion.span
      style={{
        height,
        opacity: active ? opacity : 0.2,
        background: "var(--signal)",
      }}
      className="w-[2px] rounded-full"
    />
  );
}
