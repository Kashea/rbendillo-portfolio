import { cn } from "@/components/ui";

export const ease = [0.22, 1, 0.36, 1] as const;

// Plain CSS on purpose: no script per block, so the page answers taps sooner. Styles are in globals.css.

// Fades up once when 20% in view. RevealWatcher in the layout sets data-in.
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <div data-reveal="" className={className} style={delay ? ({ "--reveal-delay": `${delay}s` } as React.CSSProperties) : undefined}>
      {children}
    </div>
  );
}

// Fades in once on load.
export function FadeIn({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <div className={cn("fade-once", className)} style={delay ? { animationDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}
