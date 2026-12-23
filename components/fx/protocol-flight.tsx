"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { protocol } from "@/lib/content";
import { Scramble } from "@/components/fx/text-fx";

const FlightScene = dynamic(() => import("./flight-scene"), { ssr: false });

function useDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setDark(el.classList.contains("dark"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

function useMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 767px)");
    const read = () => setM(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);
  return m;
}

type Stage = (typeof protocol)[number];

// One stage's caption: fades and slides in around its point on the scroll track.
function StagePanel({ st, i, progress }: { st: Stage; i: number; progress: MotionValue<number> }) {
  const n = protocol.length;
  const c = (i + 0.5) / n;
  const w = 0.5 / n;
  const first = i === 0;
  const last = i === n - 1;
  const cl = (v: number) => Math.min(1, Math.max(0, v));
  const r4 = [cl(c - w * 1.6), cl(c - w * 0.6), cl(c + w * 0.6), cl(c + w * 1.6)];
  const r3 = [cl(c - w * 1.6), c, cl(c + w * 1.6)];
  const opacity = useTransform(progress, r4, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(progress, r3, [first ? 0 : 60, 0, last ? 0 : -60]);
  const blur = useTransform(progress, r4, [first ? 0 : 8, 0, 0, last ? 0 : 8]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const right = i % 2 === 1;
  return (
    <motion.div
      style={{ opacity, y, filter }}
      className={`pointer-events-none absolute inset-x-5 bottom-[12%] md:inset-x-auto md:bottom-auto md:top-1/2 md:w-[min(26rem,34vw)] md:-translate-y-1/2 ${
        right ? "md:right-[6vw]" : "md:left-[6vw]"
      }`}
    >
      <div className="rounded-[14px] border border-border bg-bg/75 p-5 backdrop-blur-md sm:p-6">
        <p className={`font-mono text-xs uppercase tracking-[0.12em] ${last ? "text-strike" : "text-accent"}`}>
          <Scramble text={`${st.label} / ${st.name}`} />
        </p>
        <p className="mt-3 font-serif text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.08]">{st.falcon}</p>
        <p className="mt-3 text-muted">{st.engineering}</p>
      </div>
    </motion.div>
  );
}

function Rail({ progress }: { progress: MotionValue<number> }) {
  const [active, setActive] = useState(0);
  useMotionValueEvent(progress, "change", (v) => setActive(Math.min(protocol.length - 1, Math.max(0, Math.floor(v * protocol.length)))));
  const fill = useTransform(progress, [0, 1], ["0%", "100%"]);
  return (
    <div className="absolute inset-x-5 top-20 md:inset-x-[6vw] md:top-24">
      <div className="relative h-px bg-border">
        <motion.div className="absolute inset-y-0 left-0 bg-accent shadow-[0_0_12px_var(--accent)]" style={{ width: fill }} />
      </div>
      <ol className="mt-3 grid grid-cols-5 gap-2">
        {protocol.map((st, i) => (
          <li
            key={st.id}
            className={`truncate font-mono text-[0.62rem] uppercase tracking-[0.1em] transition-colors duration-300 sm:text-[0.7rem] ${
              i === active ? "text-fg" : "text-muted/60"
            }`}
          >
            <span className={i === active ? "text-accent" : ""}>{st.label}</span>
            <span className="hidden lg:inline"> {st.name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Static, accessible list for reduced motion (and the source of truth for screen readers).
function StaticStages() {
  return (
    <ol className="grid gap-4 md:grid-cols-5" aria-label="The Peregrine Protocol, five stages">
      {protocol.map((st, i) => (
        <li key={st.id} className="rounded-[14px] border border-border bg-bg p-5">
          <p className={`font-mono text-xs uppercase tracking-[0.1em] ${i === protocol.length - 1 ? "text-strike" : "text-accent"}`}>
            {st.label} / {st.name}
          </p>
          <p className="mt-2 text-sm text-muted">{st.falcon}</p>
          <p className="mt-2 font-medium">{st.engineering}</p>
        </li>
      ))}
    </ol>
  );
}

export function ProtocolFlight() {
  const reduce = useReducedMotion();
  const dark = useDark();
  const mobile = useMobile();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [near, setNear] = useState(false);

  // Mount the WebGL scene only when the section is near the viewport.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(!!e?.isIntersecting), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (reduce)
    return (
      <div ref={ref}>
        <StaticStages />
      </div>
    );

  return (
    <div ref={ref} className="relative h-[460vh] md:h-[520vh]">
      <ol className="sr-only" aria-label="The Peregrine Protocol, five stages">
        {protocol.map((st) => (
          <li key={st.id}>
            {st.label} {st.name}. {st.falcon} {st.engineering}
          </li>
        ))}
      </ol>
      <div className="sticky top-0 h-dvh overflow-hidden" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_70%)]" />
        <div className="absolute inset-0">{near && <FlightScene progress={scrollYProgress} dark={dark} mobile={mobile} />}</div>
        <Rail progress={scrollYProgress} />
        {protocol.map((st, i) => (
          <StagePanel key={st.id} st={st} i={i} progress={scrollYProgress} />
        ))}
      </div>
    </div>
  );
}
