"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  type Variants,
} from "framer-motion";
import { ArrowUpRight, Download } from "lucide-react";
import { profile } from "@/content/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useUIStore } from "@/store/ui-store";
import { useSmoothScroll } from "@/components/smooth-scroll";
import { NAV_SCROLL_OFFSET } from "@/lib/sections";
import DotField from "@/components/ui/DotField";
import { SocialIcon } from "./BrandIcons";
import { Terminal } from "./Terminal";
import { DynamicWeight } from "./DynamicWeight";

/**
 * Hero entrance — a choreographed "wake up" that plays *after* the boot screen
 * clears (gated on the shared `booted` cue), never underneath it.
 *
 * The timeline below is a set of delays, in seconds, measured from the moment
 * the overlay begins dismissing. Elements arrive in a deliberate order —
 * title (masked reveal) → role → intro → CTAs → socials → terminal —
 * then the terminal wakes and starts typing. Everything moves on GPU-cheap
 * transforms (opacity / translate / scale / clip-path) so it holds 60fps and
 * shifts no layout. Under reduced motion the whole thing renders at rest.
 */
const T = {
  title: 0.55,
  role: 1.0,
  intro: 1.12,
  ctas: 1.28,
  socials: 1.62,
  terminal: 1.55,
  settle: 2.5, // terminal begins typing; idle shimmer arms
};

// A calm expo-out — confident deceleration, no overshoot.
const EASE = [0.22, 1, 0.36, 1] as const;

// Generic "fade up" with a per-element delay.
const fadeUp = (delay: number, y = 16): Variants => ({
  hidden: { opacity: 0, y },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay } },
});

// Title: a soft masked reveal that wipes left → right (clip-path is
// compositor-driven and causes no reflow), riding in on a small lift.
// Only the right edge animates (the left→right wipe). Top / bottom / left stay
// constant and extend *past* the box — the tight `leading-[0.95]` lets the "y"
// descender spill below the line box, and weight-morphing widens glyphs, so the
// resting clip is padded on those sides to never touch a letter.
const titleReveal: Variants = {
  hidden: { opacity: 0, y: 10, clipPath: "inset(-0.15em 100% -0.35em 0)" },
  show: {
    opacity: 1,
    y: 0,
    clipPath: "inset(-0.15em -4% -0.35em 0)",
    transition: {
      delay: T.title,
      clipPath: { duration: 1.0, ease: EASE },
      y: { duration: 1.0, ease: EASE },
      opacity: { duration: 0.5, ease: "linear" },
    },
  },
};

// CTA group + item: a tight spring stagger so the buttons "settle" into place.
const ctaGroup: Variants = {
  hidden: {},
  show: { transition: { delayChildren: T.ctas, staggerChildren: 0.09 } },
};
const ctaItem: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 420, damping: 26 },
  },
};

// Socials group + item: fade-and-lift, one by one.
const socialGroup: Variants = {
  hidden: {},
  show: { transition: { delayChildren: T.socials, staggerChildren: 0.07 } },
};
const socialItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

// Terminal: fades in while scaling 98% → 100%.
const terminalReveal: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.9, ease: EASE, delay: T.terminal },
  },
};

/**
 * Magnetic — the wrapped element drifts a few pixels toward the cursor and
 * springs back on leave. Restrained (Stripe-style), capped at 10px.
 */
function Magnetic({
  children,
  strength = 0.35,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cap = 10;
    const mx = (e.clientX - (r.left + r.width / 2)) * strength;
    const my = (e.clientY - (r.top + r.height / 2)) * strength;
    x.set(Math.max(-cap, Math.min(cap, mx)));
    y.set(Math.max(-cap, Math.min(cap, my)));
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={reduced ? undefined : { x: sx, y: sy }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Hero() {
  const reduced = useReducedMotion();
  const booted = useUIStore((s) => s.booted);
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);

  const go = (id: string) => scrollTo(`#${id}`, { offset: NAV_SCROLL_OFFSET });

  // Reveal state: reduced motion snaps straight to rest; otherwise we hold at
  // "hidden" until the boot cue lands, then run the timeline.
  const reveal = reduced || booted ? "show" : "hidden";

  // The terminal stays quiet (no typing, no cursor) until the entrance has
  // essentially finished — the last beat of the sequence. Under reduced motion
  // there is no sequence to wait for, so that case is derived rather than set
  // from the effect body (which would be a cascading render).
  const [settled, setSettled] = useState(false);
  const terminalLive = settled || (booted && reduced);
  useEffect(() => {
    if (!booted || reduced) return;
    const id = window.setTimeout(() => setSettled(true), T.settle * 1000);
    return () => window.clearTimeout(id);
  }, [booted, reduced]);

  // --- subtle mouse depth (a few px, springed) — foreground vs. terminal ---
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const depthX = useSpring(dx, { stiffness: 120, damping: 20, mass: 0.5 });
  const depthY = useSpring(dy, { stiffness: 120, damping: 20, mass: 0.5 });
  const contentX = useTransform(depthX, (v) => v * 6);
  const contentMouseY = useTransform(depthY, (v) => v * 6);
  const termX = useTransform(depthX, (v) => v * -8);
  const termMouseY = useTransform(depthY, (v) => v * -8);

  // --- scroll: as the hero leaves, content recedes with a touch of depth so
  // the next section reads as gliding over it (restrained, not a big parallax).
  //
  // Measured in raw pixels off the *page* scroll rather than as a progress
  // ratio through this section. `useScroll({ target })` has to measure the
  // element, and under Lenis those measurements came back unstable here — the
  // ratio would climb, then fall back toward zero, so the cue faded out and
  // then reappeared straight over the navbar. Page scroll needs no measurement
  // and the hero is exactly one viewport tall, so a viewport-relative distance
  // expresses the same intent with none of the fragility.
  const { scrollY } = useScroll();
  const [vh, setVh] = useState(0);
  const [heroH, setHeroH] = useState(0);
  useEffect(() => {
    const measure = () => {
      setVh(window.innerHeight);
      setHeroH(sectionRef.current?.offsetHeight ?? 0);
    };
    measure();
    window.addEventListener("resize", measure);
    // Height alone can change without a resize (fonts landing, the terminal
    // growing as it types), and this is a static box read — not a scroll-linked
    // measurement — so it stays stable under Lenis.
    const el = sectionRef.current;
    const ro = el ? new ResizeObserver(measure) : null;
    if (el && ro) ro.observe(el);
    return () => {
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
  }, []);
  // SSR / first paint has no viewport yet; 800 keeps the ranges sane until the
  // effect lands on the same frame.
  const span = vh || 800;
  // On phones the grid stacks, so the hero is taller than one viewport and the
  // terminal starts *below* the fold. Nothing may fade before it has had its
  // turn on screen, so the whole exit is offset by the hero's overflow: it
  // begins the moment the section's bottom edge reaches the viewport's bottom.
  // A one-viewport hero (every `lg` layout) has no overflow, so `exit` is 0 and
  // the desktop timing is untouched.
  const exit = Math.max(0, heroH - span);
  const at = (f: number) => exit + span * f;
  const contentLift = useTransform(scrollY, [exit, at(0.6)], [0, -70]);
  const termLift = useTransform(scrollY, [exit, at(0.6)], [0, -28]);
  const heroFade = useTransform(scrollY, [exit, at(0.55)], [1, 0]);

  // Dot field: the last layer to leave. It outlasts the content a little
  // (0.7 vs. 0.55 span) and lifts far less (-20 vs. -70), so it reads as part
  // of the backdrop the content floats over rather than another panel.
  const dotsOpacity = useTransform(scrollY, [exit, at(0.3), at(0.7)], [1, 0.8, 0]);
  const dotsLift = useTransform(scrollY, [exit, at(0.6)], [0, -20]);

  // Compose mouse depth + scroll lift into a single Y per column.
  const contentY = useTransform(
    [contentMouseY, contentLift],
    ([m, s]: number[]) => m + s,
  );
  const termY = useTransform(
    [termMouseY, termLift],
    ([m, s]: number[]) => m + s,
  );

  const onSectionMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduced) return;
    const r = sectionRef.current?.getBoundingClientRect();
    if (!r) return;
    dx.set((e.clientX - (r.left + r.width / 2)) / r.width);
    dy.set((e.clientY - (r.top + r.height / 2)) / r.height);
  };
  const onSectionLeave = () => {
    dx.set(0);
    dy.set(0);
  };
  // Only the pointer/scroll displacement lives here. `heroFade` deliberately
  // does *not*: bound to `style.opacity` on these columns it never rendered,
  // because they sit inside the entrance variant tree, whose animations own
  // `opacity` and keep resetting it to 1. The fade now rides its own wrapper
  // above that tree (see below), where nothing else claims the property.
  const depthStyle = (x: typeof contentX, y: typeof contentY) =>
    reduced ? undefined : { x, y };

  return (
    <section
      id="home"
      ref={sectionRef}
      data-section="home"
      aria-labelledby="hero-title"
      onMouseMove={onSectionMove}
      onMouseLeave={onSectionLeave}
      className="section-pad relative mx-auto flex min-h-[100svh] max-w-[120rem] items-center py-28 lg:py-24"
    >
      {/* Dot field — the blueprint grid's finer subdivision. Spacing is 24px,
          a fifth of the 120px grid cell, and the colour sits just above the
          grid lines', so it reads as the same drawing at a closer zoom rather
          than a second texture. A radial mask pools it behind the content and
          lets it dissolve into the grid long before any edge.
          Outer wrapper breaks out of the `max-w` cap (static, because its own
          translate would be overwritten by Framer); the next owns the scroll
          exit; the inner one the wake-up fade. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-screen -translate-x-1/2"
      >
        <motion.div
          style={reduced ? undefined : { opacity: dotsOpacity, y: dotsLift }}
          className="h-full w-full"
        >
          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={reduced || booted ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 1.8, ease: EASE, delay: reduced ? 0 : 0.4 }}
            className="hero-dots h-full w-full"
          >
            <DotField
              dotRadius={2}
              dotSpacing={22}
              cursorRadius={340}
              bulgeStrength={34}
              glowRadius={220}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll fade. Owns nothing but `opacity`, and sits *above* the variant
          tree so the entrance animations below can't claim the property. */}
      <motion.div
        style={reduced ? undefined : { opacity: heroFade }}
        className="relative z-10 w-full"
      >
        <motion.div
          initial={reduced ? false : "hidden"}
          animate={reveal}
          className="grid w-full items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16 2xl:gap-20"
        >
          {/* LEFT — depth wrapper forwards the entrance state to its children */}
          <motion.div style={depthStyle(contentX, contentY)}>
            {/* name — the loudest element on the page; reveals with a masked
                left→right wipe, then each letter morphs weight toward the cursor */}
            <motion.h1
              id="hero-title"
              variants={reduced ? undefined : titleReveal}
              className="font-display text-[clamp(3rem,7.5vw,6rem)] leading-[0.95] tracking-tight text-balance 2xl:text-[clamp(6rem,6.25vw,8rem)]"
            >
              <DynamicWeight
                text="Duru Gencay"
                from={420}
                to={880}
                width={[112, 92]}
              />
            </motion.h1>

            {/* role — one quiet line, no decorative label */}
            <motion.p
              variants={reduced ? undefined : fadeUp(T.role, 12)}
              className="mt-4 font-display text-xl font-normal text-muted sm:text-2xl 2xl:text-3xl"
            >
              {profile.title}
            </motion.p>

            {/* intro — kept to ~three airy lines */}
            <motion.p
              variants={reduced ? undefined : fadeUp(T.intro, 12)}
              className="mt-6 max-w-xl text-base leading-[1.75] text-muted text-pretty sm:text-lg 2xl:max-w-[38rem]"
            >
              {profile.heroIntro}
            </motion.p>

            {/* primary actions — spring in with a subtle stagger */}
            <motion.div
              variants={reduced ? undefined : ctaGroup}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <motion.div variants={reduced ? undefined : ctaItem}>
                <Magnetic>
                  <button
                    onClick={() => go("mission-archive")}
                    className="group inline-flex items-center gap-2 rounded-full bg-signal-fill px-5 py-3 text-sm font-semibold text-on-signal transition-transform duration-300 will-change-transform hover:-translate-y-0.5 active:scale-[0.97]"
                  >
                    View projects
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </Magnetic>
              </motion.div>

              <motion.a
                variants={reduced ? undefined : ctaItem}
                href="/Duru_Gencay_Resume.pdf"
                download
                className="group inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface-2 px-5 py-3 text-sm font-medium text-fg transition-[transform,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:bg-surface-3 active:scale-[0.97]"
              >
                <Download className="h-4 w-4 text-signal transition-transform duration-300 group-hover:-translate-y-0.5" />
                Resume
              </motion.a>
            </motion.div>

            {/* socials — plain links, not a second row of pill buttons. Two
                CTAs plus four pills read as a template; links read as a person. */}
            <motion.ul
              variants={reduced ? undefined : socialGroup}
              className="mt-8 flex flex-wrap items-center gap-x-6"
            >
              {profile.socials.map((s) => (
                <motion.li
                  key={s.label}
                  variants={reduced ? undefined : socialItem}
                >
                  <a
                    href={s.href}
                    target={s.icon === "mail" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted transition-colors duration-200 hover:text-fg"
                  >
                    <SocialIcon
                      icon={s.icon}
                      className="h-4 w-4 text-subtle transition-colors duration-200 group-hover:text-signal"
                    />
                    <span className="underline decoration-border-strong underline-offset-4 transition-colors duration-200 group-hover:decoration-signal">
                      {s.label}
                    </span>
                  </a>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          {/* RIGHT — terminal: narrower, taller, floated into its own space */}
          <motion.div style={depthStyle(termX, termY)} className="w-full">
            <motion.div
              variants={reduced ? undefined : terminalReveal}
              className="mx-auto w-full max-w-[660px] lg:ml-auto lg:mr-0 lg:max-w-none"
            >
              <Terminal start={terminalLive} />
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
