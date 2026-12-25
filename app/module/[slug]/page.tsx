import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { modules } from "@/lib/content";
import { Hero } from "@/components/hero/hero";
import { JsonLd } from "@/components/json-ld";
import { webPageLd } from "@/lib/structured-data";

const slugs = [...modules.map((m) => m.slug), "protocol"];

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

// Title and description for a module address, shared by the metadata and the structured data.
function moduleInfo(slug: string): { title: string; description: string } | null {
  if (slug === "protocol") {
    return { title: "The Peregrine Protocol", description: "Five stages every build goes through, from first map to the audit trail." };
  }
  const m = modules.find((x) => x.slug === slug);
  return m ? { title: m.title, description: m.summary } : null;
}

export async function generateMetadata({ params }: PageProps<"/module/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const info = moduleInfo(slug);
  if (!info) return {};
  return { alternates: { canonical: `/module/${slug}` }, ...info };
}

// A shareable address for every console module. It renders the same console with that module open.
export default function ModulePage({ params }: PageProps<"/module/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[100svh]" />}>
      <ModuleView params={params} />
    </Suspense>
  );
}

async function ModuleView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const info = moduleInfo(slug);
  if (!slugs.includes(slug) || !info) notFound();
  return (
    <>
      <JsonLd data={webPageLd(`/module/${slug}`, info.title, info.description)} />
      <Hero initial={slug} />
    </>
  );
}
