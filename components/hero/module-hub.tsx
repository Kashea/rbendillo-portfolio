"use client";

import { useEffect, useRef, useState } from "react";
import { modules } from "@/lib/content";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// The hero figure: eight modules on dashed links around the falcon, drawn in the same
// isometric line style as the Hairline figures further down the page.

const C = 0.866;
const D = 172; // spacing between tiles, in ground units
const HALF = 40; // half a tile
const HUB = 44; // half the centre plate
const r1 = (n: number) => Math.round(n * 10) / 10;
const iso = (x: number, y: number, z = 0) => [r1((x - y) * C), r1((x + y) * 0.5 - z)] as const;
const line = (pts: (readonly [number, number])[]) => "M" + pts.map((p) => p.join(" ")).join("L");

// A slab standing on the ground at the origin: its outline, and the edges under its lit top.
function slab(h: number, t: number) {
  const top = [iso(-h, -h, t), iso(h, -h, t), iso(h, h, t), iso(-h, h, t)];
  return {
    outline: line([top[0]!, top[1]!, iso(h, -h), iso(h, h), iso(-h, h), top[3]!]) + "Z",
    edges: line([top[1]!, top[2]!, top[3]!]) + line([top[2]!, iso(h, h)]),
    slot: line([iso(-h, -h), iso(h, -h), iso(h, h), iso(-h, h)]) + "Z",
  };
}
const tile = slab(HALF, 10);
const hub = slab(HUB, 16);

// Clockwise from the top of the figure.
const spots = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]] as const;

// Small line glyphs, drawn flat and then laid onto the tile.
const glyphs: Record<string, string> = {
  "ai-automation": "M-20 -8h13v16h-13z M7 -8h13v16h-13z M-7 0h14",
  agents: "M-5 -14h10v10h-10z M-20 6h10v10h-10z M10 6h10v10h-10z M0 -4v5 M-15 6v-5h30v5",
  "llm-grounding": "M-18 -13h32 M-18 -4h16 M-18 5h12 M15 6a8 8 0 1 1-16 0a8 8 0 1 1 16 0 M13 12l7 7",
  evaluation: "M-18 0l11 11l25 -24",
  safety: "M-13 -3h26v18h-26z M-8 -3v-6a8 8 0 0 1 16 0v6",
  "web-apps": "M-20 -15h40v30h-40z M-20 -6h40 M-6 -6v21",
  data: "M-17 -14h34v9h-34z M-17 -5h34v9h-34z M-17 4h34v9h-34z",
  teaching: "M0 -9v22 M0 -9c-6 -5 -13 -5 -19 -3v22c6 -2 13 -2 19 3 M0 -9c6 -5 13 -5 19 -3v22c-6 -2 -13 -2 -19 3",
};
// These read as symbols rather than objects, so they face the viewer.
const facing = new Set(["evaluation", "safety", "llm-grounding"]);
const onPlane = `matrix(${C} 0.5 ${-C} 0.5 0 0)`;

const items = modules.map((m, i) => {
  const [gx, gy] = spots[i % spots.length]!;
  const len = Math.hypot(gx, gy);
  // Links run from the hub's edge to the tile's edge, along the ground.
  const from = HUB + 8;
  const to = D - HALF - 6;
  const [x, y] = iso(gx * D, gy * D);
  return { m, x, y, len, link: line([iso(gx * from, gy * from), iso(gx * to, gy * to)]) };
});

export function ModuleHub({ onOpen }: { onOpen: (slug: string) => void }) {
  const reduce = useReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const [held, setHeld] = useState<number | null>(null); // under the pointer or focused
  const [tour, setTour] = useState<number | null>(null); // the figure showing itself around

  // Until someone reaches for it, the figure lifts one tile at a time. Stops off screen.
  useEffect(() => {
    if (reduce || held !== null || !ref.current) return;
    let timer = 0;
    let i = -1;
    const step = () => {
      i = (i + 1) % items.length;
      setTour(i);
    };
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e?.isIntersecting) timer = window.setInterval(step, 2000);
      else setTour(null);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
      setTour(null);
    };
  }, [reduce, held]);

  const active = held ?? tour;
  const current = active !== null && active >= 0 ? items[active]!.m : null;

  const open = (slug: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onOpen(slug);
  };

  return (
    <div className="module-hub">
      <svg ref={ref} viewBox="-372 -240 744 490" role="group" aria-label="What I build: choose a module" className="block h-auto w-full overflow-visible">
        {items.map(({ m, link }, i) => (
          <g key={m.slug} aria-hidden>
            <path d={link} className="mh-link" />
            <path d={link} pathLength={1} className={`mh-wire ${i === active ? "is-on" : ""}`} />
          </g>
        ))}

        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- SVG link; the click opens in place */}
        <a href="/module/protocol" onClick={open("protocol")} aria-label="The Protocol: five stages every build goes through" className="mh-item mh-core">
          <path d={hub.outline} className="mh-plate" />
          <path d={hub.edges} className="mh-edge" />
          <g transform={`translate(0 -16) ${onPlane} rotate(-45) scale(0.145) translate(-256 -262)`}>
            <polygon points="256,462 422,90 302,232 278,58 256,100 234,58 210,232 90,90" className="mh-falcon" />
            <path d="M256 150V420 M256 330L300 286L352 186 M256 330L212 286L160 186" className="mh-falcon" />
          </g>
          <text y={82} textAnchor="middle" className="mh-label">
            The Protocol
          </text>
        </a>

        {items.map(({ m, x, y }, i) => (
          <g key={m.slug} transform={`translate(${x} ${y})`}>
            <a
              href={`/module/${m.slug}`}
              aria-label={`${m.name}: ${m.title}`}
              onClick={open(m.slug)}
              onPointerEnter={() => setHeld(i)}
              onPointerLeave={() => setHeld(null)}
              onFocus={() => setHeld(i)}
              onBlur={() => setHeld(null)}
              className={`mh-item ${i === active ? "is-on" : ""}`}
            >
              {/* A still target, so the tile rising never pulls itself out from under the pointer. */}
              <rect x={-68} y={-50} width={136} height={126} fill="transparent" />
              <path d={tile.slot} className="mh-slot" />
              <g className="mh-drop" style={{ animationDelay: `${120 + i * 70}ms` }}>
                <g className="mh-tile">
                  <path d={tile.outline} className="mh-plate" />
                  <path d={tile.edges} className="mh-edge" />
                  <path d={glyphs[m.slug]} transform={`translate(0 -10) ${onPlane}${facing.has(m.slug) ? " rotate(-45)" : ""}`} className="mh-glyph" />
                </g>
              </g>
              <text y={70} textAnchor="middle" className="mh-label">
                {m.name}
              </text>
            </a>
          </g>
        ))}
      </svg>
      <p className="mt-2 min-h-[1.6rem] text-center text-sm text-muted" aria-hidden>
        {current ? current.title : "Eight things I build, one method at the centre. Pick one to see the proof."}
      </p>
    </div>
  );
}
