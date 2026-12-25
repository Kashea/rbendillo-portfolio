"use client";

import { useEffect, useRef, useState } from "react";

// Line figures draw themselves in one blocking step, so each waits until it is about a screen away.
// The empty box has the shape every figure uses, so nothing moves when the drawing arrives.
export function WhenNear({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !box.current) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [near]);
  return near ? children : <div ref={box} style={{ aspectRatio: "5 / 4" }} aria-hidden />;
}
