"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, type Variants } from "framer-motion";
import { timeline } from "@/content/timeline";
import type { TimelineEntry } from "@/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSmoothScroll } from "@/components/smooth-scroll";
import { NAV_SCROLL_OFFSET } from "@/lib/sections";
import { clsx } from "@/lib/clsx";

const EASE = [0.16, 1, 0.3, 1] as const;

/* Panel timing: the incoming frame wipes up over WIPE seconds, and the
   outgoing one only disappears once it is fully covered. */
const WIPE = 1;
/* How long a chapter must stay in the reading band before the panel follows
   it, so a fast scroll doesn't flick through every frame on the way. */
const SETTLE_MS = 250;

/* Chapter reveal: the container staggers its parts, so a photo and the text
   under it arrive one after another instead of as one late block. */
const chapterReveal: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const lineReveal: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};
const photoReveal: Variants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  show: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.8, ease: EASE },
  },
};
const photoSettle: Variants = {
  hidden: { scale: 1.06 },
  show: { scale: 1, transition: { duration: 1.2, ease: EASE } },
};

const TOTAL = String(timeline.length).padStart(2, "0");
const num = (i: number) => String(i + 1).padStart(2, "0");
const yearOf = (e: TimelineEntry) => e.date.match(/\d{4}/)?.[0] ?? "";
const lastYearOf = (e: TimelineEntry) =>
  e.date.match(/\d{4}/g)?.at(-1) ?? "";
const cityOf = (e: TimelineEntry) => e.location?.split(",")[0].trim() ?? "";
const range = (a: string, b: string) => (a === b ? a : `${a}–${b}`);

const YEARS = range(
  yearOf(timeline[0]),
  timeline.reduce((max, e) => (lastYearOf(e) > max ? lastYearOf(e) : max), ""),
);

/* Route stops: home, the exchange, home again. Each entry maps to one stop by
   its `place` and whether it comes before or after the time in Europe. */
const firstAbroad = timeline.findIndex((e) => e.place === "europe");
const abroadCity = firstAbroad === -1 ? "" : cityOf(timeline[firstAbroad]);
const ROUTE = abroadCity ? ["Izmir", abroadCity, "Izmir"] : ["Izmir"];
const stopOf = (i: number) =>
  firstAbroad === -1
    ? 0
    : timeline[i].place === "europe"
      ? 1
      : i < firstAbroad
        ? 0
        : 2;

/* Eras: a run of chapters at the same route stop. The list labels the first
   chapter of each one ("Izmir · 2022–2024"), which carries the place on
   small screens where the panel and its route are hidden. */
const ERA_LABEL: Record<number, string> = {};
timeline.forEach((_, i) => {
  if (i > 0 && stopOf(i) === stopOf(i - 1)) return;
  let end = i;
  while (end + 1 < timeline.length && stopOf(end + 1) === stopOf(i)) end++;
  // Start years only: a long-running entry (the chess club, 2024–2026)
  // shouldn't stretch its era over the time spent abroad.
  const last = yearOf(timeline[end]);
  ERA_LABEL[i] = `${ROUTE[stopOf(i)]} · ${range(yearOf(timeline[i]), last)}`;
});

const anchorOf = (e: TimelineEntry) => `journey-${e.id}`;

/* ------------------------------------------------------------ frames */

/** Stand-in for chapters without a photo: the chapter itself, set in type,
 *  rather than a fake picture. Leading with the role keeps each one distinct
 *  (several share a city). */
function Plate({ entry, index }: { entry: TimelineEntry; index: number }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-surface">
      <div
        className="absolute inset-0 opacity-70 [mask-image:radial-gradient(120%_90%_at_30%_100%,#000_30%,transparent_85%)]"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "2.5rem 2.5rem",
        }}
      />
      <span className="absolute left-5 top-4 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle tabular-nums">
        Chapter {num(index)} · {yearOf(entry)}
      </span>
      <div className="absolute inset-x-5 bottom-5">
        <p className="font-display text-[clamp(2rem,3.4vw,3rem)] font-[600] leading-[0.95] tracking-[-0.03em] text-fg text-balance">
          {entry.role}
        </p>
        {entry.org && (
          <p className="mt-4 text-muted">{entry.org}</p>
        )}
        <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-signal">
          {cityOf(entry)} · {entry.date}
        </p>
      </div>
    </div>
  );
}

function Photo({ entry, sizes }: { entry: TimelineEntry; sizes: string }) {
  return (
    <Image
      src={entry.image!}
      alt={`${entry.role}${entry.location ? `, ${entry.location}` : ""}`}
      fill
      sizes={sizes}
      className="object-cover"
      style={{ objectPosition: entry.imagePosition ?? "50% 50%" }}
    />
  );
}

function Route({ stop }: { stop: number }) {
  return (
    <ol
      aria-label="Route"
      className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]"
    >
      {ROUTE.map((city, i) => (
        <li key={i} className="flex items-center gap-3">
          {i > 0 && (
            <span aria-hidden className="h-px w-6 bg-border-subtle sm:w-10" />
          )}
          <span
            aria-current={i === stop ? "step" : undefined}
            className={clsx(
              "flex items-center gap-1.5 transition-colors duration-500",
              i === stop ? "text-signal" : "text-subtle",
            )}
          >
            {/* filled vs hollow marker, so "you are here" isn't colour alone */}
            <span
              aria-hidden
              className={clsx(
                "h-1.5 w-1.5 rounded-full border border-current",
                i === stop && "bg-current",
              )}
            />
            {city}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------ panel */

function ChapterIndex({ active }: { active: number }) {
  const { scrollTo } = useSmoothScroll();

  return (
    <nav aria-label="Journey chapters">
      <ol className="flex gap-1.5">
        {timeline.map((e, i) => {
          const on = i === active;
          return (
            <li key={e.id} className="flex-1">
              <button
                type="button"
                aria-current={on ? "step" : undefined}
                aria-label={`${yearOf(e)}: ${e.role}`}
                onClick={() =>
                  scrollTo(`#${anchorOf(e)}`, { offset: NAV_SCROLL_OFFSET })
                }
                className="group flex w-full flex-col gap-2 rounded-sm py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <span
                  aria-hidden
                  className={clsx(
                    "h-0.5 w-full rounded-full transition-colors duration-500",
                    on
                      ? "bg-signal"
                      : "bg-border-subtle group-hover:bg-subtle",
                  )}
                />
                <span
                  className={clsx(
                    "font-mono text-[11px] tabular-nums tracking-[0.15em] transition-colors duration-500",
                    on ? "text-fg" : "text-subtle group-hover:text-muted",
                  )}
                >
                  {num(i)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StickyPanel({ active }: { active: number }) {
  const reduced = useReducedMotion();
  const entry = timeline[active];

  return (
    <div className="sticky top-24">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] border border-border-subtle bg-surface">
        {timeline.map((e, i) => {
          const on = i === active;
          return (
            <motion.div
              key={e.id}
              className="absolute inset-0"
              initial={false}
              animate={
                on
                  ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, zIndex: 2 }
                  : { clipPath: "inset(100% 0% 0% 0%)", opacity: 0, zIndex: 1 }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : on
                    ? {
                        clipPath: { duration: WIPE, ease: EASE },
                        opacity: { duration: 0 },
                        zIndex: { duration: 0 },
                      }
                    : {
                        clipPath: { delay: WIPE, duration: 0 },
                        opacity: { delay: WIPE, duration: 0 },
                        zIndex: { duration: 0 },
                      }
              }
            >
              {/* the incoming frame settles from a slight zoom, so the
                  change reads as a slow reveal rather than a cut */}
              <motion.div
                className="absolute inset-0"
                initial={false}
                animate={{ scale: on ? 1 : 1.08 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : on
                      ? { duration: WIPE * 1.4, ease: EASE }
                      : { delay: WIPE, duration: 0 }
                }
              >
                {e.image ? (
                  <Photo entry={e} sizes="(min-width: 1024px) 40vw, 1px" />
                ) : (
                  <Plate entry={e} index={i} />
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-4">
        <ChapterIndex active={active} />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-subtle tabular-nums">
          {num(active)} / {TOTAL}
          {entry.location && <> · {entry.location}</>}
        </p>
        <Route stop={stopOf(active)} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ chapter */

function Chapter({
  entry,
  index,
  active,
  onActive,
}: {
  entry: TimelineEntry;
  index: number;
  active: boolean;
  onActive: (i: number) => void;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  // A band across the middle of the viewport decides which chapter is being
  // read; no scroll listeners, so it works under Lenis too.
  const inBand = useInView(ref, { margin: "-40% 0px -40% 0px" });

  useEffect(() => {
    if (inBand) onActive(index);
  }, [inBand, index, onActive]);

  const v = (variants: Variants) => (reduced ? undefined : variants);
  const era = ERA_LABEL[index];

  return (
    <li
      ref={ref}
      id={anchorOf(entry)}
      className="scroll-mt-24 last:border-b last:border-border-subtle"
    >
      {era && (
        <p
          className={clsx(
            "flex items-center gap-2 pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-signal tabular-nums",
            index > 0 && "pt-8 lg:pt-10",
          )}
        >
          <span
            aria-hidden
            className="h-1.5 w-1.5 rounded-full bg-current"
          />
          {era}
        </p>
      )}

      <motion.div
        variants={v(chapterReveal)}
        initial={reduced ? undefined : "hidden"}
        whileInView={reduced ? undefined : "show"}
        viewport={{ once: true, amount: 0, margin: "0px 0px -12% 0px" }}
        className={clsx(
          "border-t border-border-subtle py-8 lg:flex lg:min-h-[44vh] lg:flex-col lg:py-10",
          "lg:transition-opacity lg:duration-500 motion-reduce:transition-none",
          active ? "lg:opacity-100" : "lg:opacity-45",
        )}
      >
        {/* inline photo: mobile only, the sticky panel takes over on lg.
            Chapters without a photo get none here; the era label above
            already carries the place. */}
        {entry.image && (
          <motion.div
            variants={v(photoReveal)}
            className="relative mb-7 aspect-[4/3] w-full max-w-[22rem] overflow-hidden rounded-[var(--radius)] border border-border-subtle bg-surface lg:hidden"
          >
            <motion.div variants={v(photoSettle)} className="absolute inset-0">
              <Photo entry={entry} sizes="22rem" />
            </motion.div>
          </motion.div>
        )}

        <motion.div
          variants={v(lineReveal)}
          className="flex items-baseline justify-between gap-4"
        >
          <p
            className={clsx(
              "font-display text-[clamp(2.25rem,4.5vw,4rem)] font-[600] leading-none tracking-[-0.03em] transition-colors duration-500",
              active ? "text-fg" : "text-fg lg:text-subtle",
            )}
          >
            {yearOf(entry)}
          </p>
          {entry.milestone && (
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal">
              Milestone
            </span>
          )}
        </motion.div>

        <motion.div variants={v(lineReveal)}>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {entry.date}
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-fg text-balance sm:text-[1.7rem]">
            {entry.role}
          </h3>
          {(entry.org || entry.location) && (
            <p className="mt-1.5 text-muted">
              {[entry.org, entry.location].filter(Boolean).join(" · ")}
            </p>
          )}
        </motion.div>

        <motion.div variants={v(lineReveal)}>
          <p className="mt-4 max-w-xl leading-relaxed text-muted text-pretty sm:text-lg">
            {entry.description}
          </p>
          {entry.bullets && (
            <p className="mt-4 max-w-xl font-mono text-xs leading-relaxed text-subtle">
              {/* each item stays whole; lines break only between items */}
              {entry.bullets.map((b, i, all) => (
                <Fragment key={b}>
                  <span className="whitespace-nowrap">
                    {b}
                    {i < all.length - 1 && <span aria-hidden> ·</span>}
                  </span>{" "}
                </Fragment>
              ))}
            </p>
          )}
        </motion.div>
      </motion.div>
    </li>
  );
}

/* ------------------------------------------------------------ section */

export function Journey() {
  const [active, setActive] = useState(0);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Follow the chapter being read only once it has held the band briefly.
  const onActive = useCallback((i: number) => {
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => setActive(i), SETTLE_MS);
  }, []);

  useEffect(
    () => () => {
      if (settle.current) clearTimeout(settle.current);
    },
    [],
  );

  return (
    <section
      id="journey"
      data-section="journey"
      aria-labelledby="journey-title"
      className="section-pad relative mx-auto max-w-[100rem] scroll-mt-24 overflow-x-clip py-28 md:py-36"
    >
      {/* masthead */}
      <div className="relative mb-10 flex items-center gap-4 md:mb-16">
        <h2
          id="journey-title"
          className="font-display text-2xl font-semibold tracking-[-0.015em] text-fg sm:text-3xl"
        >
          Journey
        </h2>
        <span className="h-px flex-1 bg-border-subtle" />
        <p className="hidden text-sm tabular-nums text-subtle sm:block">
          {YEARS}
        </p>
      </div>

      <div className="grid lg:grid-cols-12 lg:gap-x-10">
        <div className="hidden lg:col-span-5 lg:block">
          <StickyPanel active={active} />
        </div>

        <ol className="lg:col-span-6 lg:col-start-7">
          {timeline.map((entry, i) => (
            <Chapter
              key={entry.id}
              entry={entry}
              index={i}
              active={i === active}
              onActive={onActive}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
