"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, X } from "lucide-react";
import { Exploded, Laptop, Loupe, Padlock, Patch, Relay, Settle, Sieve, Slow } from "@lucasmarkes/hairline/react";
import { modules, projects, protocol, site } from "@/lib/content";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Chip, Container } from "@/components/ui";
import { ModuleHub } from "./module-hub";

type Open = string | null; // module slug | "protocol"

// One figure per module, picked for what it does: a path through a hub, sieves for tests, a lock for safety.
const figures: Record<string, typeof Relay> = {
  "ai-automation": Relay,
  agents: Settle,
  "llm-grounding": Loupe,
  evaluation: Sieve,
  safety: Padlock,
  "web-apps": Exploded,
  data: Patch,
  teaching: Laptop,
  protocol: Slow,
};

const btn = "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[0.95rem] font-medium transition-colors";

export function Hero({ initial = null }: { initial?: Open }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<Open>(initial);
  const standalone = initial !== null;
  // On a module's own page the module title is the main heading, so the site headline steps down.
  const Headline = standalone ? "p" : "h1";

  useEffect(() => {
    const onPop = () => setOpen(window.location.pathname.match(/^\/module\/([^/]+)/)?.[1] ?? null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Modules get a shareable address without leaving the page.
  const select = useCallback(
    (next: Open) => {
      if (next === null && standalone) {
        router.push("/");
        return;
      }
      setOpen(next);
      const url = next ? `/module/${next}` : "/";
      if (window.location.pathname !== url) window.history.pushState(null, "", url);
    },
    [router, standalone],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && select(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, select]);

  return (
    <section id="deck" className="pt-16">
      <Container className="max-w-[1320px]">
        <div className="grid items-center gap-x-12 gap-y-10 py-10 lg:min-h-[min(700px,calc(100svh-11.5rem))] lg:grid-cols-12 lg:py-4">
          <div className="min-w-0 lg:col-span-5">
            <p className="text-sm text-muted">
              <span className="font-medium text-fg">{site.short}</span>, {site.role}
            </p>
            <Headline className="mt-5 font-serif text-[clamp(2.5rem,4.7vw,4.1rem)] leading-[1.02]">
              {site.headline[0]} <span className="text-accent">{site.headline[1]}</span> {site.headline[2]}
            </Headline>
            <p className="mt-6 max-w-[52ch] text-muted">{site.lede}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={site.cv} download className={`${btn} bg-accent text-accent-ink hover:brightness-110`}>
                <Download size={16} strokeWidth={1.75} aria-hidden /> Download CV
              </a>
              <Link href="/#contact" className={`${btn} border border-border hover:border-fg/40`}>
                Let&apos;s talk
              </Link>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={open ?? "hub"}
                initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.22, ease: "easeOut" }}
              >
                {open ? <ModulePanel open={open} select={select} heading={standalone ? "h1" : "h2"} /> : <ModuleHub onOpen={select} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <dl className="grid grid-cols-2 border-t border-border lg:grid-cols-4">
          {site.proof.map((p) => (
            <div key={p.label} className="flex flex-col-reverse justify-end py-5 pr-6">
              <dt className="mt-1.5 text-sm leading-snug text-muted">{p.label}</dt>
              <dd className="font-serif text-3xl leading-none">{p.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

function ModulePanel({ open, select, heading: Heading }: { open: string; select: (o: Open) => void; heading: "h1" | "h2" }) {
  const head = useRef<HTMLHeadingElement>(null);
  const i = modules.findIndex((m) => m.slug === open);
  const m = modules[i];

  // Keyboard and screen reader users land on what just opened.
  useEffect(() => head.current?.focus({ preventScroll: true }), []);

  if (!m && open !== "protocol") return null;
  const Figure = figures[open] ?? Slow;
  const work = m ? m.work.map((s) => projects.find((p) => p.slug === s)).filter((p) => p !== undefined) : [];
  const n = modules.length;

  return (
    <article className="rounded-[14px] border border-border bg-surface p-5 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => select(null)} className="inline-flex min-h-10 items-center gap-2 text-sm text-muted hover:text-fg">
          <X size={15} aria-hidden /> All modules
        </button>
        {m && (
          <div className="flex gap-2">
            <button type="button" aria-label="Previous module" onClick={() => select(modules[(i + n - 1) % n]!.slug)} className="grid size-10 place-items-center rounded-full border border-border hover:border-fg/40">
              <ArrowLeft size={15} aria-hidden />
            </button>
            <button type="button" aria-label="Next module" onClick={() => select(modules[(i + 1) % n]!.slug)} className="grid size-10 place-items-center rounded-full border border-border hover:border-fg/40">
              <ArrowRight size={15} aria-hidden />
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 grid items-center gap-6 sm:grid-cols-[1fr_13rem]">
        <div>
          <Heading ref={head} tabIndex={-1} className="font-serif text-[clamp(1.7rem,2.6vw,2.4rem)] leading-[1.06] outline-none">
            {m ? m.title : "The Peregrine Protocol"}
          </Heading>
          <p className="mt-4 text-muted">{m ? m.summary : "Five stages every build goes through, from first map to the audit trail."}</p>
        </div>
        <div className="line-figure on-surface mx-auto w-full max-w-[15rem]">
          <Figure play />
        </div>
      </div>

      {m?.story && <p className="mt-6 max-w-[68ch]">{m.story}</p>}

      <ul className="mt-6 border-t border-border">
        {m
          ? m.proof.map((x) => (
              <li key={x} className="border-b border-border py-3">
                {x}
              </li>
            ))
          : protocol.map((s) => (
              <li key={s.id} className="grid gap-x-4 border-b border-border py-3 sm:grid-cols-[11rem_1fr]">
                <span className="font-medium">{s.name}</span>
                <span className="text-muted">{s.engineering}</span>
              </li>
            ))}
      </ul>

      {m && (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {m.stack.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
      )}
      {(work.length > 0 || m?.link) && (
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {work.map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`} className="inline-flex min-h-10 items-center gap-1.5 font-medium text-accent hover:underline">
              {p.title} case study <ArrowUpRight size={15} aria-hidden />
            </Link>
          ))}
          {m?.link && (
            <a href={m.link.href} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 font-medium text-accent hover:underline">
              {m.link.label} <ArrowUpRight size={15} aria-hidden />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
