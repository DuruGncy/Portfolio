"use client";

import { motion } from "framer-motion";
import { Mail, ArrowUp, ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSmoothScroll } from "@/components/smooth-scroll";
import { SocialIcon } from "@/components/hero/BrandIcons";

export function Contact() {
  const reduced = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const socials = profile.socials.filter((s) => s.icon !== "mail");

  return (
    <section
      id="contact"
      data-section="contact"
      aria-labelledby="contact-title"
      className="section-pad relative mx-auto max-w-5xl scroll-mt-24 py-28 md:py-36"
    >
      {/* ---- closing statement ----
          Left-aligned and specific: who this is for, what she offers, and the
          real address as the button. A recruiter can read or copy the email
          without opening a mail client. */}
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 16 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-end"
      >
        <div>
          <h2
            id="contact-title"
            className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl"
          >
            Recruiting for a master&apos;s or an AI &amp; data team?
          </h2>
          <p className="mt-5 max-w-xl text-pretty text-muted">
            I graduated in June 2026 and I&apos;m looking for a
            research-oriented master&apos;s applying AI to resource management,
            or an AI &amp; data role. Happy to relocate. Email is the quickest
            way to reach me.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-signal-fill px-6 py-3.5 font-semibold text-on-signal transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
          >
            <Mail className="h-5 w-5" aria-hidden />
            {profile.email}
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </a>
        </div>

        {/* socials — written out with handles, not bare icon circles */}
        <ul className="space-y-1 md:justify-self-end">
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-11 items-center gap-3 text-muted transition-colors duration-200 hover:text-fg"
              >
                <SocialIcon
                  icon={s.icon}
                  className="h-[18px] w-[18px] text-subtle transition-colors duration-200 group-hover:text-signal"
                />
                <span className="font-medium text-fg">{s.label}</span>
                <span className="text-sm text-subtle">{s.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* ---- footer ---- */}
      <footer className="mt-20 flex flex-col items-center gap-4 border-t border-border-subtle pt-8 sm:flex-row sm:justify-between">
        <p className="font-mono text-xs text-subtle">
          © 2026 Duru Gencay
        </p>
        <p className="text-sm text-subtle">
          Made in Izmir, Türkiye
        </p>
        <button
          type="button"
          onClick={() => scrollTo(0)}
          className="group inline-flex items-center gap-2 rounded-full border border-border-subtle px-4 py-2 font-mono text-xs text-muted transition-colors hover:border-border-strong hover:text-fg"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
        </button>
      </footer>
    </section>
  );
}
