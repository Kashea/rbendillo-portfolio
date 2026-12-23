"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// Smooth, eased wheel scrolling. Native scroll stays the source of truth,
// so sticky sections, anchors and scroll-linked effects keep working. Off for reduced motion and touch.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -80 }, autoRaf: true });
    return () => lenis.destroy();
  }, []);
  return null;
}

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

// Giant outlined name band. Drifts on its own, speeds up and skews with scroll velocity.
export function VelocityBand({ items }: { items: string[] }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);
  const smooth = useSpring(vel, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const skew = useTransform(smooth, [-2500, 0, 2500], [8, 0, -8]);
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * -2.2 * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * -Math.abs(f) * 2.2 * (delta / 1000);
    base.set(base.get() + move);
  });

  const row = (
    <span className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className={i % 2 ? "band-solid" : "band-outline"}>{t}</span>
          <span className="mx-[0.35em] inline-block size-[0.16em] rotate-45 bg-fire" />
        </span>
      ))}
    </span>
  );

  return (
    <div className="relative overflow-hidden border-y border-border py-6 md:py-10" aria-hidden>
      <motion.div className="flex w-max whitespace-nowrap font-serif text-[clamp(3.5rem,11vw,10rem)] leading-none" style={{ x, skewX: reduce ? 0 : skew }}>
        {row}
        {row}
      </motion.div>
    </div>
  );
}

// 3D card: assembles from a tilted, scattered pose as it scrolls in (card-story style),
// then tilts toward the cursor with a spotlight that follows it.
export function TiltCard({ children, index = 0, className }: { children: React.ReactNode; index?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 55%"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const side = index % 3 === 0 ? -1 : index % 3 === 1 ? 1 : 0.4;
  const inRotX = useTransform(p, [0, 1], [38, 0]);
  const inRotZ = useTransform(p, [0, 1], [side * 7, 0]);
  const inY = useTransform(p, [0, 1], [140, 0]);
  const inScale = useTransform(p, [0, 1], [0.86, 1]);
  const inOpacity = useTransform(p, [0, 0.5], [0, 1]);

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const tiltX = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 });
  const tiltY = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });
  const rotX = useTransform(() => inRotX.get() + tiltX.get());
  const sx = useTransform(mx, (v) => `${v * 100}%`);
  const sy = useTransform(my, (v) => `${v * 100}%`);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${sx} ${sy}, color-mix(in srgb, var(--accent) 16%, transparent), transparent 60%)`;

  if (reduce) return <div ref={ref} className={className}>{children}</div>;

  return (
    <div ref={ref} className={className} style={{ perspective: 1200 }}>
      <motion.div
        className="group/tilt relative h-full"
        style={{ rotateX: rotX, rotateY: tiltY, rotateZ: inRotZ, y: inY, scale: inScale, opacity: inOpacity, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
      >
        {children}
        <motion.div className="pointer-events-none absolute inset-0 z-10 rounded-[14px] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100" style={{ background: spot }} />
      </motion.div>
    </div>
  );
}
