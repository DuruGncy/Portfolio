"use client";

import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { profile } from "@/content/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const EASE = [0.16, 1, 0.3, 1] as const;

const reveal: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

function languageLine() {
  return profile.languages
    .map((l) => {
      const level =
        l.level === "Native"
          ? "native"
          : l.level === "Beginner"
            ? "learning"
            : l.level;
      return `${l.name} (${level})`;
    })
    .join(", ");
}

export function WhoIAm() {
  const reduced = useReducedMotion();
  const paras = profile.aboutParagraphs;
  const { portrait } = profile;

  // "Speaks" is built from profile.languages so the list has one source.
  const facts = [...profile.aboutFacts];
  const focusAt = facts.findIndex((f) => f.label === "Focus");
  facts.splice(focusAt === -1 ? facts.length : focusAt + 1, 0, {
    label: "Speaks",
    value: languageLine(),
  });

  const anim = (variants: Variants) =>
    reduced
      ? {}
      : {
          variants,
          initial: "hidden",
          whileInView: "show",
          viewport: { once: true, amount: 0.3 },
        };

  return (
    <section
      id="who-i-am"
      data-section="who-i-am"
      aria-labelledby="who-i-am-title"
      className="section-pad relative mx-auto max-w-[100rem] scroll-mt-24 overflow-hidden py-28 md:py-36"
    >
      {/* masthead */}
      <motion.div
        {...anim(reveal)}
        className="relative mb-12 flex items-center gap-4 md:mb-16"
      >
        <h2
          id="who-i-am-title"
          className="font-display text-2xl font-semibold tracking-[-0.015em] text-fg sm:text-3xl"
        >
          Who I am
        </h2>
        <span className="h-px flex-1 bg-border-subtle" />
      </motion.div>

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-16">
        {/* statement */}
        <motion.p
          {...anim(reveal)}
          className="font-display text-[clamp(2rem,4vw,3.75rem)] font-[560] leading-[1.08] tracking-[-0.02em] text-fg text-balance lg:col-span-10"
        >
          {paras[0]}
        </motion.p>

        {/* portrait */}
        {/* The in-view trigger sits on the unclipped figure: a fully clipped
            element never reports as intersecting, so it would stay hidden. */}
        <motion.figure
          initial={reduced ? undefined : "hidden"}
          whileInView={reduced ? undefined : "show"}
          viewport={{ once: true, amount: 0.25 }}
          className="mx-auto w-full max-w-[26rem] lg:col-span-5 lg:mx-0 lg:max-w-none lg:self-start"
        >
          <motion.div
            variants={{
              hidden: { clipPath: "inset(100% 0% 0% 0%)" },
              show: {
                clipPath: "inset(0% 0% 0% 0%)",
                transition: { duration: 0.9, ease: EASE },
              },
            }}
            className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] border border-border-subtle bg-surface"
          >
            <motion.div
              variants={{
                hidden: { scale: 1.08 },
                show: { scale: 1, transition: { duration: 1.1, ease: EASE } },
              }}
              className="absolute inset-0"
            >
              <Image
                src={portrait.src}
                alt={portrait.alt}
                fill
                sizes="(min-width: 1024px) 40vw, 26rem"
                className="object-cover"
                style={{
                  objectPosition: portrait.position ?? "50% 50%",
                  // Journey shows this photo wide; zoom in here so the
                  // portrait reads as her, not the palace.
                  transform: `scale(${portrait.zoom ?? 1})`,
                  transformOrigin: portrait.position ?? "50% 50%",
                }}
              />
            </motion.div>
          </motion.div>
          <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
            {portrait.caption}
          </figcaption>
        </motion.figure>

        {/* body */}
        <motion.div
          {...anim({ show: { transition: { staggerChildren: 0.08 } } })}
          className="max-w-2xl lg:col-span-6 lg:col-start-7 lg:self-end"
        >
          <motion.p
            variants={reduced ? undefined : reveal}
            className="leading-relaxed text-muted text-pretty sm:text-lg"
          >
            {paras[1]}
          </motion.p>

          <motion.p
            variants={reduced ? undefined : reveal}
            className="my-8 font-display text-2xl font-medium leading-snug text-fg text-balance sm:text-[1.7rem]"
          >
            {paras[2]}
          </motion.p>

          <motion.p
            variants={reduced ? undefined : reveal}
            className="leading-relaxed text-muted text-pretty sm:text-lg"
          >
            {paras[3]}
          </motion.p>

          {/* spec sheet */}
          <motion.dl
            variants={reduced ? undefined : reveal}
            className="mt-10 border-b border-border-subtle"
          >
            {facts.map((f) => (
              <div
                key={f.label}
                className="grid gap-1 border-t border-border-subtle py-3.5 sm:grid-cols-[9.5rem_1fr] sm:gap-6"
              >
                <dt className="pt-0.5 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-subtle">
                  {f.label}
                </dt>
                <dd className="text-fg">{f.value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.p
            variants={reduced ? undefined : reveal}
            className="mt-10 font-display text-xl font-medium text-fg text-balance sm:text-2xl"
          >
            {paras[5]}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
