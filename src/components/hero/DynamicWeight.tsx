"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface DynamicWeightProps {
  /** The text to render, split per-letter. */
  text: string;
  /** Resting weight, far from the cursor (100–900). */
  from?: number;
  /** Peak weight, directly under the cursor (100–900). */
  to?: number;
  /** How far the proximity reach extends, in px. */
  strength?: number;
  /**
   * Per-frame easing factor (0–1) for ramp-in and ramp-out smoothing.
   * Higher snaps faster to the target weight; lower is more fluid.
   */
  transition?: number;
  /**
   * Optional `wdth` axis, [resting, peak]. Letters narrow as they thicken, so
   * the line keeps roughly the same length while the cursor sweeps it.
   */
  width?: readonly [number, number];
  /** Applied to the outer wrapper. */
  className?: string;
}

/**
 * Morphs each letter between two font weights based on its distance from the
 * cursor, driving a live variable-font hover effect. Weights are mutated
 * directly on the DOM each frame (no React re-render) for smooth 60fps output.
 *
 * Requires a variable font with a `wght` axis (and `wdth`, if `width` is set)
 * on the wrapping element — here that's Mona Sans (`--font-display`, loaded
 * variable with its width axis in layout.tsx).
 */
export function DynamicWeight({
  text,
  from = 400,
  to = 800,
  strength = 130,
  transition = 0.16,
  width,
  className,
}: DynamicWeightProps) {
  const [wFrom, wTo] = width ?? [0, 0];
  const axes = (wght: number) => {
    if (!width) return `"wght" ${wght.toFixed(1)}`;
    const t = (wght - from) / (to - from || 1);
    return `"wght" ${wght.toFixed(1)}, "wdth" ${(wFrom + (wTo - wFrom) * t).toFixed(1)}`;
  };
  const reduced = useReducedMotion();
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // Words and the runs of spaces between them, each word tagged with the
  // running index of its first letter (spaces get no ref, they never morph).
  const words: { word: string; start: number }[] = [];
  let letterCount = 0;
  for (const part of text.split(/(\s+)/)) {
    if (part === "") continue;
    if (/^\s+$/.test(part)) {
      words.push({ word: " ", start: -1 });
    } else {
      words.push({ word: part, start: letterCount });
      letterCount += Array.from(part).length;
    }
  }

  useEffect(() => {
    if (reduced) return;
    const letters = letterRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (letters.length === 0) return;

    // Current weight per letter, smoothed toward its target each frame.
    const weights = letters.map(() => from);
    // Rest-position centers, cached so morphing weights never feed back into
    // the proximity math (which would cause jitter).
    let centers = letters.map(() => ({ x: 0, y: 0 }));
    const pointer = { x: 0, y: 0, active: false };

    const measure = () => {
      centers = letters.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };

    const onMove = (x: number, y: number) => {
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };
    const onMouse = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onMove(t.clientX, t.clientY);
    };
    const onLeave = () => {
      pointer.active = false;
    };

    let raf = 0;
    const tick = () => {
      for (let i = 0; i < letters.length; i++) {
        const c = centers[i];
        let target = from;
        if (pointer.active) {
          const d = Math.hypot(pointer.x - c.x, pointer.y - c.y);
          const proximity = Math.max(0, 1 - d / strength); // 1 at center → 0 at reach
          target = from + (to - from) * proximity;
        }
        const next = weights[i] + (target - weights[i]) * transition;
        weights[i] = next;
        letters[i].style.fontVariationSettings = axes(next);
      }
      raf = requestAnimationFrame(tick);
    };

    measure();
    raf = requestAnimationFrame(tick);

    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    // Re-measure once the variable font swaps in and metrics settle.
    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `axes` is derived from from/to/width
  }, [reduced, from, to, strength, transition, text, wFrom, wTo]);

  // Reduced motion: render statically at the midpoint weight, no tracking.
  const restWeight = reduced ? Math.round((from + to) / 2) : from;

  return (
    <span className={className}>
      {/* Semantic text for screen readers; the morphing letters are decorative. */}
      <span className="sr-only">{text}</span>
      {/* Letters are grouped per word inside a no-wrap span: each letter is an
          inline-block, and without the grouping the browser may break the
          line between *any* two of them ("Duru G / encay"). Spaces stay
          outside the groups, so they remain the only break opportunities. */}
      <span aria-hidden="true">
        {words.map(({ word, start }, w) =>
          word === " " ? (
            " "
          ) : (
            <span key={w} style={{ whiteSpace: "nowrap" }}>
              {Array.from(word).map((ch, j) => {
                const i = start + j;
                return (
                  <span
                    key={i}
                    ref={(el) => {
                      letterRefs.current[i] = el;
                    }}
                    style={{
                      display: "inline-block",
                      fontVariationSettings: axes(restWeight),
                      willChange: "font-variation-settings",
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
