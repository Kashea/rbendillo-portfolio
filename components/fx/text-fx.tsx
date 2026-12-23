"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ease } from "@/components/motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+=";

// Characters cycle through random glyphs and lock in left to right when the text enters view.
export function Scramble({ text, className, duration = 0.9 }: { text: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!inView || reduce) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / (duration * 1000));
      const locked = Math.floor(p * text.length);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]!;
        s += i < locked || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setOut(s);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, text, duration]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  );
}

// "40/40" counts 0 -> 40 and keeps "/40"; "15 yrs" keeps " yrs". Non-numeric values render as-is.
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();
  const m = /^(\d+)(.*)$/.exec(value);
  const target = m ? Number(m[1]) : 0;
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    if (!m || !inView || reduce) return;
    const ctl = animate(0, target, { duration: 1.4, ease, onUpdate: (v) => setN(Math.round(v)) });
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, target]);

  if (!m) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden className="tabular-nums">
        {/* Real value first: right for crawlers, no-JS and reduced motion, and it matches on hydration. */}
        {n ?? target}
        {m[2]}
      </span>
    </span>
  );
}

function ScrubWord({ word, i, total, progress }: { word: string; i: number; total: number; progress: MotionValue<number> }) {
  const start = i / total;
  const opacity = useTransform(progress, [start, start + 1 / total], [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

// Words light up one by one as the paragraph scrolls through the viewport.
export function ScrubText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  if (reduce) return <p ref={ref} className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <ScrubWord key={i} word={w} i={i} total={words.length} progress={scrollYProgress} />
        ))}
      </span>
    </p>
  );
}

// Headline words rise out of a blur, staggered, once the headline is in view.
// The trigger sits on the wrapper: the words start clipped, so they cannot observe themselves.
export function WordsRise({ text, accent, className }: { text: string; accent?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const all = accent ? [...words, accent] : words;
  const hidden = { y: "70%", opacity: 0, filter: "blur(10px)" };
  const shown = { y: "0%", opacity: 1, filter: "blur(0px)" };
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{accent ? `${text} ${accent}` : text}</span>
      <span aria-hidden>
        {all.map((w, i) => {
          const isAccent = accent && i === all.length - 1;
          return (
            <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
              <motion.span
                className="inline-block"
                initial={reduce ? false : hidden}
                animate={reduce || inView ? shown : hidden}
                transition={reduce ? { duration: 0 } : { duration: 0.8, ease, delay: i * 0.06 }}
              >
                {isAccent ? <em>{w}</em> : w}
                {i < all.length - 1 ? "\u00a0" : ""}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

// Pulls its child toward the cursor while hovered, springs back on leave.
export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });
  return (
    <motion.span
      ref={ref}
      className="inline-block"
      style={reduce ? undefined : { x: sx, y: sy }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
