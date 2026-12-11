"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { books } from "@/content/books";
import type { Book } from "@/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/* ── Organic lean: deterministic trig mix (from the reference shelf) ── */
function getLean(idx: number) {
  const raw = Math.sin(idx * 2.4 + 0.8) * 2.6 + Math.cos(idx * 1.1 + 0.3) * 1.4;
  // Round to 2dp: the browser's CSSOM rounds high-precision angles when it
  // parses the server HTML, so an unrounded value would never match the
  // client render and would trip a hydration warning. Rounding here keeps the
  // serialized transform byte-identical on both sides (and immune to any
  // Math.sin drift between the Node and browser engines).
  return Math.round(raw * 100) / 100;
}

/* ── Covers ───────────────────────────────────────────────────────────
   Each book gets its own composition, like a shelf of real paperbacks:
   one large flat shape that fills the cover, and the title set big in the
   site's Mona Sans, at a width and weight chosen for that book. All art is
   original (no copyrighted cover art) and drawn from three colours per book:
   `c0` (ground), `spine` (deep tone) and `accent` (ink). The SVG is inlined
   in the DOM, so the site's font variables resolve inside it. To use a real
   cover instead, set `coverImage` on the book and this is skipped. */

type TextOpts = {
  size: number;
  fill: string;
  anchor?: "start" | "middle" | "end";
  font?: "display" | "mono";
  wdth?: number;
  wght?: number;
  ls?: number;
  op?: number;
};

function text(x: number, y: number, s: string, o: TextOpts): string {
  const font = o.font ?? "display";
  const axes =
    font === "display"
      ? `font-variation-settings:'wdth' ${o.wdth ?? 100},'wght' ${o.wght ?? 700};`
      : "";
  return `<text x="${x}" y="${y}" font-size="${o.size}" fill="${o.fill}"
    text-anchor="${o.anchor ?? "start"}" letter-spacing="${o.ls ?? 0}"
    font-weight="${o.wght ?? (font === "mono" ? 500 : 700)}" opacity="${o.op ?? 1}"
    style="font-family:var(--font-${font}),sans-serif;${axes}">${s}</text>`;
}

/** Small mono author credit, the same register on every cover. */
function author(b: Book, x: number, y: number, fill: string, anchor: TextOpts["anchor"] = "start") {
  return text(x, y, b.author.toUpperCase(), {
    size: 6.5,
    fill,
    anchor,
    font: "mono",
    ls: 1.3,
    op: 0.85,
  });
}

function coverArt(b: Book): string {
  const W = b.coverW;
  const H = b.h;
  const G = b.c0; // ground
  const D = b.spine; // deep tone
  const A = b.accent; // ink
  const cx = W / 2;
  const m = 14; // margin

  switch (b.id) {
    /* Dark Matter: a corridor of doors receding to one lit door. */
    case 1: {
      const top = 34;
      const bottom = H - 112;
      const frames = Array.from({ length: 7 }, (_, k) => {
        const i = k * 10;
        return `<rect x="${m + i}" y="${top + i}" width="${W - 2 * m - 2 * i}"
          height="${bottom - top - 2 * i}" fill="none" stroke="${A}"
          stroke-width="${1 + k * 0.15}" opacity="${0.18 + k * 0.12}"/>`;
      }).join("");
      const doorY = (top + bottom) / 2;
      return `${frames}
        <rect x="${cx - 6}" y="${doorY - 8}" width="12" height="20" fill="${A}"/>
        ${author(b, m, 22, A)}
        ${text(m, H - 58, "DARK", { size: 44, fill: A, wdth: 75, wght: 820 })}
        ${text(m, H - 18, "MATTER", { size: 44, fill: A, wdth: 75, wght: 820 })}`;
    }

    /* The Alchemist: a low sun over two dunes. */
    case 2:
      return `
        <circle cx="${W * 0.64}" cy="84" r="52" fill="${A}"/>
        <path d="M ${4 * m} 66 l 3 7 l 7 3 l -7 3 l -3 7 l -3 -7 l -7 -3 l 7 -3 z" fill="${D}"/>
        <path d="M 0 ${H * 0.64} Q ${W * 0.35} ${H * 0.52} ${W * 0.7} ${H * 0.63} T ${W * 1.4} ${H * 0.6} V ${H} H 0 Z"
          fill="${D}" opacity="0.5"/>
        <path d="M 0 ${H * 0.78} Q ${W * 0.45} ${H * 0.68} ${W} ${H * 0.76} V ${H} H 0 Z" fill="${D}"/>
        ${author(b, m, 22, A)}
        ${text(m, H - 36, "THE", { size: 11, fill: A, wdth: 125, wght: 500, ls: 3 })}
        ${text(m, H - 15, "ALCHEMIST", { size: 20, fill: A, wdth: 112, wght: 620 })}`;

    /* Circe: a crescent moon crossed by a herb sprig. */
    case 3: {
      const mx = W * 0.55;
      const sx = 34;
      const sy = H - 90;
      const ex = W * 0.68;
      const ey = 92;
      const ang = (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI;
      const leaves = [0.18, 0.32, 0.46, 0.6, 0.74, 0.88]
        .map((t, i) => {
          const x = sx + (ex - sx) * t;
          const y = sy + (ey - sy) * t;
          const side = i % 2 === 0 ? -40 : 40;
          return `<ellipse cx="${x}" cy="${y}" rx="11" ry="4"
            transform="rotate(${ang + side} ${x} ${y}) translate(9 0)" fill="${D}"/>`;
        })
        .join("");
      return `
        <circle cx="${mx}" cy="112" r="72" fill="${A}"/>
        <circle cx="${mx + 30}" cy="96" r="64" fill="${G}"/>
        <line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="${D}" stroke-width="2.2" stroke-linecap="round"/>
        ${leaves}
        ${author(b, cx, H - 70, A, "middle")}
        ${text(cx + 2, H - 26, "CIRCE", { size: 36, fill: A, anchor: "middle", wdth: 125, wght: 300, ls: 4 })}`;
    }

    /* A Game of Thrones: a gold crown on a field split in two. */
    case 4: {
      const by = H * 0.68;
      return `
        <polygon points="0,${H * 0.47} ${W},${H * 0.62} ${W},${H} 0,${H}" fill="${D}"/>
        ${text(m, 40, "A GAME OF", { size: 15, fill: A, wdth: 100, wght: 600, ls: 2 })}
        ${text(m - 1, 82, "THRONES", { size: 40, fill: A, wdth: 75, wght: 850 })}
        <path d="M ${cx - 60} ${by} L ${cx - 60} ${by - 50} L ${cx - 30} ${by - 25}
          L ${cx} ${by - 72} L ${cx + 30} ${by - 25} L ${cx + 60} ${by - 50} L ${cx + 60} ${by} Z" fill="${A}"/>
        <rect x="${cx - 60}" y="${by + 6}" width="120" height="10" fill="${A}"/>
        <circle cx="${cx}" cy="${by - 14}" r="4.5" fill="${D}"/>
        <circle cx="${cx - 36}" cy="${by - 10}" r="3.5" fill="${D}"/>
        <circle cx="${cx + 36}" cy="${by - 10}" r="3.5" fill="${D}"/>
        ${author(b, m, H - 18, A)}`;
    }

    /* Dune: twin suns over layered dunes, the name across the top. */
    case 5: {
      const bands = [0, 1, 2, 3]
        .map((k) => {
          const y = 164 + k * 30;
          return `<path d="M 0 ${y + 8} Q ${W * 0.3} ${y - 12} ${W * 0.6} ${y + 4} T ${W * 1.2} ${y} V ${H} H 0 Z"
            fill="${D}" opacity="${0.35 + k * 0.22}"/>`;
        })
        .join("");
      return `
        ${text(m - 1, 60, "DUNE", { size: 48, fill: A, wdth: 125, wght: 820 })}
        ${author(b, m, 80, A)}
        <circle cx="${W * 0.68}" cy="128" r="26" fill="${A}"/>
        <circle cx="${W * 0.3}" cy="116" r="11" fill="${A}" opacity="0.75"/>
        ${bands}`;
    }

    /* Sophie's World: a question mark whose dot is a letter. */
    case 6: {
      const qy = 84;
      return `
        <rect x="0" y="${H - 74}" width="${W}" height="74" fill="${D}"/>
        <path d="M ${cx - 32} ${qy} A 32 32 0 1 1 ${cx} ${qy + 32} L ${cx} ${qy + 56}"
          fill="none" stroke="${A}" stroke-width="16" stroke-linecap="round"/>
        <rect x="${cx - 17}" y="${qy + 76}" width="34" height="23" rx="1.5" fill="${A}"/>
        <polyline points="${cx - 17},${qy + 76} ${cx},${qy + 90} ${cx + 17},${qy + 76}"
          fill="none" stroke="${G}" stroke-width="2"/>
        ${author(b, m, 22, A)}
        ${text(m, H - 42, "SOPHIE’S", { size: 26, fill: A, wdth: 100, wght: 720 })}
        ${text(m, H - 16, "WORLD", { size: 26, fill: A, wdth: 100, wght: 720 })}`;
    }

    /* Origin: a network spiralling out from one node. */
    case 7: {
      const oy = 104;
      const n = 110;
      const pts = Array.from({ length: n }, (_, i) => {
        const a = (i * 137.508 * Math.PI) / 180;
        const r = Math.sqrt(i + 1) * 6.4;
        return [cx + Math.cos(a) * r, oy + Math.sin(a) * r, i / n] as const;
      });
      const links = pts
        .filter((_, i) => i % 9 === 4)
        .map(([x, y]) => `<line x1="${cx}" y1="${oy}" x2="${x}" y2="${y}" stroke="${A}" stroke-width="0.6" opacity="0.3"/>`)
        .join("");
      const dots = pts
        .map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="${0.9 + f * 2.2}" fill="${A}" opacity="${0.95 - f * 0.55}"/>`)
        .join("");
      return `
        ${links}${dots}
        <circle cx="${cx}" cy="${oy}" r="5.5" fill="${A}"/>
        <line x1="${m}" y1="${H - 62}" x2="${W - m}" y2="${H - 62}" stroke="${A}" stroke-width="0.6" opacity="0.4"/>
        ${author(b, m, H - 46, A)}
        ${text(m, H - 20, "ORIGIN", { size: 22, fill: A, font: "mono", wght: 500, ls: 4 })}`;
    }

    /* My Year of Rest and Relaxation: one closed eye. */
    case 8: {
      const ey = 96;
      const p0 = [cx - 50, ey];
      const p1 = [cx, ey + 40];
      const p2 = [cx + 50, ey];
      const lashes = [0.14, 0.28, 0.42, 0.58, 0.72, 0.86]
        .map((t) => {
          const u = 1 - t;
          const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
          const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
          const dx = x - cx;
          const dy = y - (ey - 30);
          const len = Math.hypot(dx, dy);
          return `<line x1="${x}" y1="${y}" x2="${x + (dx / len) * 13}" y2="${y + (dy / len) * 13}"
            stroke="${A}" stroke-width="2.6" stroke-linecap="round"/>`;
        })
        .join("");
      return `
        <path d="M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}"
          fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round"/>
        ${lashes}
        ${text(cx + 44, 70, "z", { size: 17, fill: D, wght: 700 })}
        ${text(cx + 56, 54, "z", { size: 12, fill: D, wght: 700 })}
        ${author(b, m, 22, A)}
        ${text(m, H - 66, "MY YEAR OF", { size: 22, fill: A, wdth: 75, wght: 760 })}
        ${text(m, H - 42, "REST AND", { size: 22, fill: A, wdth: 75, wght: 760 })}
        ${text(m, H - 18, "RELAXATION", { size: 22, fill: A, wdth: 75, wght: 760 })}`;
    }

    default:
      return `${author(b, m, 22, A)}
        ${text(m, H - 18, b.title.toUpperCase(), { size: 18, fill: A, wdth: 75 })}`;
  }
}

function coverSVG(b: Book): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.coverW} ${b.h}"
    preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="${b.coverW}" height="${b.h}" fill="${b.c0}"/>
    ${coverArt(b)}
  </svg>`;
}

/* ── Spines ───────────────────────────────────────────────────────────
   The spine belongs to the same book as the cover: same ground colour, the
   title in the same lettering as its front, a small mark lifted from the
   cover art at the head, and the author's surname at the foot above a
   deep-tone band. Text reads top to bottom, as on English-language spines. */

const SPINE_TYPE: Record<number, { wdth: number; wght: number; ls: number; font?: "mono" }> = {
  1: { wdth: 75, wght: 820, ls: 0.5 },
  2: { wdth: 112, wght: 620, ls: 0.5 },
  3: { wdth: 125, wght: 300, ls: 3 },
  4: { wdth: 75, wght: 850, ls: 0.5 },
  5: { wdth: 125, wght: 820, ls: 1 },
  6: { wdth: 100, wght: 720, ls: 0.5 },
  7: { wdth: 100, wght: 500, ls: 3, font: "mono" },
  8: { wdth: 75, wght: 760, ls: 0.5 },
};

/** Rough uppercase advance per em, by width axis (mono is fixed). */
function advance(wdth: number, mono?: boolean) {
  if (mono) return 0.6;
  return wdth <= 75 ? 0.56 : wdth <= 100 ? 0.68 : wdth <= 112 ? 0.74 : 0.82;
}

function spineMark(b: Book, x: number, y: number, s: number): string {
  const G = b.c0;
  const D = b.spine;
  const A = b.accent;
  switch (b.id) {
    case 1:
      return `<rect x="${x - s}" y="${y - s}" width="${2 * s}" height="${2 * s}" fill="none" stroke="${A}" stroke-width="1"/>
        <rect x="${x - s * 0.3}" y="${y - s * 0.45}" width="${s * 0.6}" height="${s * 0.9}" fill="${A}"/>`;
    case 2:
      return `<circle cx="${x}" cy="${y}" r="${s}" fill="${A}"/>`;
    case 3:
      return `<circle cx="${x}" cy="${y}" r="${s}" fill="${A}"/>
        <circle cx="${x + s * 0.45}" cy="${y - s * 0.25}" r="${s * 0.85}" fill="${G}"/>`;
    case 4:
      return `<path d="M ${x - s} ${y + s * 0.7} L ${x - s} ${y - s * 0.3} L ${x - s * 0.5} ${y + s * 0.15}
        L ${x} ${y - s} L ${x + s * 0.5} ${y + s * 0.15} L ${x + s} ${y - s * 0.3} L ${x + s} ${y + s * 0.7} Z" fill="${A}"/>`;
    case 5:
      return `<circle cx="${x + s * 0.35}" cy="${y + s * 0.2}" r="${s * 0.75}" fill="${A}"/>
        <circle cx="${x - s * 0.65}" cy="${y - s * 0.45}" r="${s * 0.35}" fill="${A}" opacity="0.75"/>`;
    case 6:
      return `<path d="M ${x - s * 0.55} ${y - s * 0.4} A ${s * 0.55} ${s * 0.55} 0 1 1 ${x} ${y + s * 0.15} L ${x} ${y + s * 0.45}"
        fill="none" stroke="${A}" stroke-width="${s * 0.32}" stroke-linecap="round"/>
        <circle cx="${x}" cy="${y + s * 0.95}" r="${s * 0.18}" fill="${A}"/>`;
    case 7:
      return `${Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return `<circle cx="${x + Math.cos(a) * s * 0.85}" cy="${y + Math.sin(a) * s * 0.85}" r="${s * 0.14}" fill="${A}" opacity="0.8"/>`;
      }).join("")}<circle cx="${x}" cy="${y}" r="${s * 0.3}" fill="${A}"/>`;
    case 8:
      return `<path d="M ${x - s} ${y - s * 0.2} Q ${x} ${y + s * 0.7} ${x + s} ${y - s * 0.2}" fill="none" stroke="${A}" stroke-width="1.4" stroke-linecap="round"/>`;
    default:
      return `<circle cx="${x}" cy="${y}" r="${s * 0.5}" fill="${D}"/>`;
  }
}

function spineSVG(b: Book): string {
  const W = b.spineW;
  const H = b.h;
  const A = b.accent;
  const cx = W / 2;
  const t = SPINE_TYPE[b.id] ?? { wdth: 75, wght: 700, ls: 0.5 };
  const mono = t.font === "mono";

  const band = 22; // deep-tone band at the foot
  const markY = 20;
  const markS = Math.min(W * 0.24, 9);

  // Surname at the foot, sized to the spine.
  const surname = b.author.split(" ").slice(-1)[0].toUpperCase();
  const aSize = Math.min(6.5, W * 0.2);
  const aLen = surname.length * (aSize * 0.6 + 1);
  const aEnd = H - band - 8;

  // Title fills the run between the mark and the surname, capped by width.
  const title = b.title.toUpperCase();
  const runStart = markY + markS + 12;
  const run = aEnd - aLen - 14 - runStart;
  const fit = (str: string, cap: number) =>
    Math.min(cap, run / (str.length * advance(t.wdth, mono) + str.length * (t.ls / 10)));
  // A long title on a thin spine breaks into two lines rather than shrinking
  // to an unreadable size.
  let lines = [title];
  if (fit(title, W * 0.46) < 10) {
    const words = title.split(" ");
    const half = Math.ceil(words.length / 2);
    lines = [words.slice(0, half).join(" "), words.slice(half).join(" ")];
  }
  const tSize = Math.max(7, Math.min(...lines.map((l) => fit(l, lines.length > 1 ? W * 0.3 : W * 0.46))));
  const lineGap = tSize * 1.05;

  const rot = (x: number, y: number, inner: string) =>
    `<g transform="translate(${x} ${y}) rotate(90)">${inner}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <rect width="${W}" height="${H}" fill="${b.c0}"/>
    <rect y="${H - band}" width="${W}" height="${band}" fill="${b.spine}"/>
    <rect y="4" width="${W}" height="1" fill="${A}" opacity="0.35"/>
    ${spineMark(b, cx, markY, markS)}
    ${rot(cx, runStart, lines.map((l, i) => text(0, (i - (lines.length - 1) / 2) * lineGap, l, { size: tSize, fill: A, font: mono ? "mono" : "display", wdth: t.wdth, wght: t.wght, ls: t.ls }).replace("<text ", '<text dominant-baseline="central" ')).join(""))}
    ${rot(cx, aEnd, text(0, 0, surname, { size: aSize, fill: A, anchor: "end", font: "mono", ls: 1, op: 0.85 }).replace("<text ", '<text dominant-baseline="central" '))}
    <circle cx="${cx}" cy="${H - band / 2}" r="${Math.min(3, W * 0.08)}" fill="${A}" opacity="0.7"/>
  </svg>`;
}

export function Books() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<{ idx: number; dir: number }>({
    idx: -1,
    dir: 1,
  });

  const viewportRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const arrowLeftRef = useRef<HTMLButtonElement>(null);
  const arrowRightRef = useRef<HTMLButtonElement>(null);
  const wrapRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Lerp-scroll state lives in refs so the rAF loop never triggers re-renders.
  const targetX = useRef(0);
  const currentX = useRef(0);
  const rafId = useRef(0);
  const reducedRef = useRef(reduced);
  const loopRef = useRef<() => void>(() => {});

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const getMaxScroll = useCallback(() => {
    const row = rowRef.current;
    const vp = viewportRef.current;
    if (!row || !vp) return 0;
    return Math.max(0, row.scrollWidth - vp.clientWidth);
  }, []);

  const updateArrows = useCallback(() => {
    arrowLeftRef.current?.classList.toggle("visible", currentX.current > 2);
    arrowRightRef.current?.classList.toggle(
      "visible",
      currentX.current < getMaxScroll() - 2,
    );
  }, [getMaxScroll]);

  // The rAF step lives in a ref so it can recurse without a self-referencing
  // callback; it only ever touches refs, so a stable identity is fine.
  useEffect(() => {
    const apply = () => {
      if (rowRef.current)
        rowRef.current.style.transform = `translateX(${-currentX.current}px)`;
    };
    loopRef.current = function step() {
      const diff = targetX.current - currentX.current;
      if (Math.abs(diff) < 0.3) {
        currentX.current = targetX.current;
        apply();
        updateArrows();
        return;
      }
      currentX.current += diff * 0.13;
      apply();
      updateArrows();
      rafId.current = requestAnimationFrame(loopRef.current);
    };
  }, [updateArrows]);

  const scrollTo = useCallback(
    (x: number) => {
      targetX.current = Math.max(0, Math.min(getMaxScroll(), x));
      if (reducedRef.current) {
        currentX.current = targetX.current;
        if (rowRef.current)
          rowRef.current.style.transform = `translateX(${-currentX.current}px)`;
        updateArrows();
        return;
      }
      cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(loopRef.current);
    },
    [getMaxScroll, updateArrows],
  );

  /* Wheel / drag / touch scrolling, wired imperatively on mount. */
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      scrollTo(targetX.current + e.deltaY * 0.8);
    };

    let dragActive = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    const onDown = (e: MouseEvent) => {
      dragActive = true;
      dragStartX = e.clientX;
      dragStartScroll = targetX.current;
      vp.style.cursor = "grabbing";
    };
    const onMove = (e: MouseEvent) => {
      if (!dragActive) return;
      scrollTo(dragStartScroll - (e.clientX - dragStartX));
    };
    const onUp = () => {
      dragActive = false;
      vp.style.cursor = "";
    };

    let touchStartX = 0;
    let touchStartScroll = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartScroll = targetX.current;
    };
    const onTouchMove = (e: TouchEvent) => {
      scrollTo(touchStartScroll - (e.touches[0].clientX - touchStartX));
    };

    vp.addEventListener("wheel", onWheel, { passive: false });
    vp.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    vp.addEventListener("touchstart", onTouchStart, { passive: true });
    vp.addEventListener("touchmove", onTouchMove, { passive: true });

    const onResize = () => updateArrows();
    window.addEventListener("resize", onResize);
    updateArrows();

    return () => {
      vp.removeEventListener("wheel", onWheel);
      vp.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      vp.removeEventListener("touchstart", onTouchStart);
      vp.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafId.current);
    };
  }, [scrollTo, updateArrows]);

  /* When a book opens, keep it in view — but only scroll if the widened book
     actually overflows, and only by the overflow. Re-centring on every click
     yanked the whole row sideways while the width was still animating; scrolling
     the minimum (usually nothing) lets the neighbours simply glide aside. */
  useEffect(() => {
    if (active.idx === -1) {
      updateArrows();
      return;
    }
    const wrap = wrapRefs.current[active.idx];
    const vp = viewportRef.current;
    if (!wrap || !vp) return;
    const raf = requestAnimationFrame(() => {
      const book = books[active.idx];
      const openW = book.spineW + book.coverW;
      // wrap.offsetLeft depends only on *preceding* books, so it's stable while
      // this book's own width animates — safe to measure immediately.
      const bookLeft = wrap.offsetLeft - currentX.current;
      const pad = 24;
      let delta = 0;
      if (openW >= vp.clientWidth - pad * 2) {
        // Wider than the viewport — centre it.
        delta = bookLeft - (vp.clientWidth - openW) / 2;
      } else if (bookLeft + openW > vp.clientWidth - pad) {
        // Cover spills off the right — reveal just the overflow.
        delta = bookLeft + openW - (vp.clientWidth - pad);
      } else if (bookLeft < pad) {
        // Spine sits under the left edge — nudge it back in.
        delta = bookLeft - pad;
      }
      if (Math.abs(delta) > 1) scrollTo(currentX.current + delta);
    });
    return () => cancelAnimationFrame(raf);
  }, [active.idx, scrollTo, updateArrows]);

  const handleClick = (idx: number) => {
    setActive((cur) => {
      if (cur.idx === idx) return { idx: -1, dir: cur.dir };
      return { idx, dir: cur.idx === -1 || idx > cur.idx ? 1 : -1 };
    });
  };

  /* Esc closes; arrows step through open books or nudge the shelf. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActive((cur) => ({ idx: -1, dir: cur.dir }));
      } else if (e.key === "ArrowRight") {
        setActive((cur) => {
          if (cur.idx === -1) {
            scrollTo(targetX.current + 160);
            return cur;
          }
          const n = Math.min(cur.idx + 1, books.length - 1);
          return n === cur.idx ? cur : { idx: n, dir: 1 };
        });
      } else if (e.key === "ArrowLeft") {
        setActive((cur) => {
          if (cur.idx === -1) {
            scrollTo(targetX.current - 160);
            return cur;
          }
          return cur.idx > 0 ? { idx: cur.idx - 1, dir: -1 } : cur;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scrollTo]);

  const selected = active.idx === -1 ? null : books[active.idx];

  return (
    <section
      id="books"
      data-section="books"
      aria-labelledby="books-title"
      className="section-pad relative mx-auto max-w-[100rem] scroll-mt-24 py-28 md:py-36"
    >
      <div className="relative mb-4 flex items-center gap-4">
        <h2
          id="books-title"
          className="font-display text-2xl font-semibold tracking-[-0.015em] text-fg sm:text-3xl"
        >
          Books
        </h2>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>
      <p className="mb-10 max-w-xl text-sm leading-relaxed text-muted">
        The books I keep coming back to, from Dune to Sophie&apos;s World. Pick
        a spine to read what I thought of it.
      </p>

      {/* ---- warm shelf panel ---- */}
      <div className="bs-section" data-reduced={reduced ? "true" : "false"}>
        <div className="bs-heading">
          <h3>Books I love</h3>
          <span className="bs-sublabel">Tap a spine</span>
        </div>

        <div className="bs-shelf-outer">
          <button
            type="button"
            ref={arrowLeftRef}
            className="bs-arrow bs-arrow-left"
            aria-label="Scroll left"
            onClick={() => scrollTo(targetX.current - 160)}
          >
            &#x2039;
          </button>
          <button
            type="button"
            ref={arrowRightRef}
            className="bs-arrow bs-arrow-right"
            aria-label="Scroll right"
            onClick={() => scrollTo(targetX.current + 160)}
          >
            &#x203a;
          </button>

          <div className="bs-viewport" ref={viewportRef}>
            <div className="bs-books-row" ref={rowRef}>
              {books.map((b, i) => {
                const isOpen = i === active.idx;
                const lean = reduced ? 0 : getLean(i);
                return (
                  <div
                    key={b.id}
                    ref={(el) => {
                      wrapRefs.current[i] = el;
                    }}
                    className={`bs-book-wrap${isOpen ? " open" : ""}`}
                    // Hinge transforms are set inline (not via .open CSS): the
                    // site runs Tailwind v4 cascade layers, which reorder the
                    // .open descendant rules below the base .bs-* rules so they
                    // never win. Inline styles bypass layers entirely.
                    style={{ transform: `rotateZ(${isOpen ? 0 : lean}deg)` }}
                  >
                    <button
                      type="button"
                      className={`bs-book-btn${isOpen ? " open" : ""}`}
                      style={{
                        width: isOpen ? b.spineW + b.coverW : b.spineW,
                        perspective: 1000,
                      }}
                      aria-label={
                        isOpen ? `Close ${b.title}` : `Open ${b.title}`
                      }
                      aria-expanded={isOpen}
                      onClick={() => handleClick(i)}
                    >
                      <div
                        className="bs-spine"
                        // The generated SVG/HTML string carries newlines and
                        // indentation between attributes that the browser
                        // collapses when it parses the SSR markup; that
                        // normalization is unavoidable and cosmetic, so we tell
                        // React to accept the DOM rather than warn on it.
                        suppressHydrationWarning
                        style={{
                          background: b.c0,
                          width: b.spineW,
                          height: b.h,
                          transform: isOpen
                            ? "rotateY(-60deg)"
                            : "rotateY(0deg)",
                        }}
                        dangerouslySetInnerHTML={{
                          __html: b.spineImage
                            ? `<img src="${b.spineImage}" alt=""><span class="bs-paper-tex"></span>`
                            : `${spineSVG(b)}<span class="bs-paper-tex"></span>`,
                        }}
                      />
                      <div
                        className="bs-cover"
                        // Same as the spine: the cover SVG string is normalized
                        // by the browser on parse, an unavoidable cosmetic diff.
                        suppressHydrationWarning
                        style={{
                          width: b.coverW,
                          height: b.h,
                          transform: isOpen
                            ? "rotateY(30deg)"
                            : "rotateY(88.8deg)",
                          visibility: isOpen ? "visible" : "hidden",
                        }}
                        dangerouslySetInnerHTML={{
                          __html: `${
                            b.coverImage
                              ? `<img src="${b.coverImage}" alt="${b.title}">`
                              : coverSVG(b)
                          }<span class="bs-paper-tex"></span><span class="bs-binding"></span>`,
                        }}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bs-plank" />

        {/* nav dots */}
        <div className="bs-dots">
          {books.map((b, i) => (
            <button
              key={b.id}
              type="button"
              className={`bs-dot${i === active.idx ? " active" : ""}`}
              aria-label={`Show ${b.title}`}
              onClick={() => handleClick(i)}
            />
          ))}
        </div>

        {/* review — slides in beside the shelf */}
        <div className="bs-review" aria-live="polite">
          <div
            className="bs-review-empty"
            style={{ opacity: selected ? 0 : 1, transition: "opacity 0.4s" }}
          >
            Tap a spine to read my take
          </div>
          <AnimatePresence mode="wait" custom={active.dir}>
            {selected && (
              <motion.div
                key={selected.id}
                className="bs-card"
                custom={active.dir}
                initial={
                  reduced ? false : { opacity: 0, x: active.dir > 0 ? 20 : -20 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, x: active.dir > 0 ? -20 : 20 }
                }
                transition={{ duration: reduced ? 0 : 0.38, ease: "easeInOut" }}
              >
                <div className="bs-card-title">{selected.title}</div>
                <div className="bs-card-byline">
                  {selected.author}
                  <span className="bs-stars" aria-hidden="true">
                    {Array.from({ length: 5 }, (_, s) => (
                      <span
                        key={s}
                        className={`bs-star ${s < selected.rating ? "on" : "off"}`}
                      >
                        ★
                      </span>
                    ))}
                  </span>
                </div>
                <p className="bs-card-thoughts">
                  &ldquo;{selected.thoughts}&rdquo;
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
