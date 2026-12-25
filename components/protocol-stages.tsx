import { Branches, Riffle, Terminal, Terrain, Vault } from "@lucasmarkes/hairline/react";
import { protocol, type StageId } from "@/lib/content";
import { Reveal } from "@/components/motion";
import { WhenNear } from "@/components/when-near";
import { cn } from "@/components/ui";

// Each stage gets the figure that does what the stage does.
const figures: Record<StageId, React.ReactNode> = {
  altitude: <Terrain play label="Line drawing of a field of pillars that rise around the pointer" />,
  lock_on: <Vault play label="Line drawing of a vault door that opens only on the right combination" />,
  human_trigger: <Riffle play label="Line drawing of a tray of cards; the one being reviewed stands up" />,
  dive: <Branches play label="Line drawing of a commit graph with a branch merging back into main" />,
  trail: <Terminal play label="Line drawing of a terminal scrolling back through its history" />,
};

export function ProtocolStages() {
  return (
    <ol className="mt-16 grid gap-px overflow-hidden rounded-[14px] border border-border bg-border md:grid-cols-6" aria-label="The Peregrine Protocol, five stages">
      {protocol.map((st, i) => (
        <li key={st.id} className={cn("bg-surface p-6 sm:p-8", i < 2 ? "md:col-span-3" : "md:col-span-2")}>
          <Reveal>
            <div className={cn("line-figure on-surface mx-auto w-full", i < 2 ? "max-w-[24rem]" : "max-w-[18rem]")}>
              <WhenNear>{figures[st.id]}</WhenNear>
            </div>
            <p className="label mt-6">
              <span className="text-accent">{st.label}</span> {st.name}
            </p>
            <h3 className={cn("mt-2 font-serif leading-[1.1]", i < 2 ? "text-3xl" : "text-2xl")}>{st.falcon}</h3>
            <p className="mt-3 text-muted">{st.engineering}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
