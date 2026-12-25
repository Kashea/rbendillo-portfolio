import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { builds } from "@/lib/builds";
import { Chip, Container, SectionHeader } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { buildsLd } from "@/lib/structured-data";

const description = "One small, working AI project at a time: tools, then pipelines, then agents. Each one runs on this site.";

export const metadata: Metadata = {
  title: "Daily AI builds",
  description,
  alternates: { canonical: "/builds" },
};

export default function BuildsPage() {
  return (
    <Container className="pb-24 pt-32">
      <JsonLd data={buildsLd(description, builds)} />
      <SectionHeader
        as="h1"
        index="BUILDS"
        title="Daily AI builds"
        lede="One small, working project at a time, shipped to this site the day it is built. Tools first, then pipelines, then agents."
      />
      <p className="mb-10 max-w-[68ch]">
        Each build is small enough to finish and real enough to use. The first, Job Fit Analyzer, compares a CV with a job ad and shows where the gaps are. Its basic scoring runs in your browser, with no
        AI needed. Every build also lists its limits, so you know what it can&apos;t do.
      </p>
      <ul className="grid gap-4">
        {builds.map((b) => (
          <li key={b.slug}>
            <Link
              href={`/builds/${b.slug}`}
              className="group grid gap-3 rounded-3xl border border-border p-6 transition-colors hover:border-fg/40 hover:bg-surface md:grid-cols-12 md:items-center md:p-8"
            >
              <p className="font-mono text-[0.75rem] text-muted md:col-span-2">
                Day {b.day} · {b.date}
              </p>
              <div className="md:col-span-7">
                <h2 className="font-serif text-3xl">{b.title}</h2>
                <p className="mt-2 text-muted">{b.summary}</p>
              </div>
              <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
                <Chip>Tier · {b.tier}</Chip>
                <ArrowRight size={18} strokeWidth={1.75} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
