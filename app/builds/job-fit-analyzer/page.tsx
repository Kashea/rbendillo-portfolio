import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { builds } from "@/lib/builds";
import { Chip, Container } from "@/components/ui";
import { JobFitAnalyzer } from "@/components/builds/job-fit-analyzer";
import { JsonLd } from "@/components/json-ld";
import { buildLd } from "@/lib/structured-data";

const build = builds.find((b) => b.slug === "job-fit-analyzer")!;

export const metadata: Metadata = {
  title: build.title,
  description: build.summary,
  alternates: { canonical: `/builds/${build.slug}` },
};

export default function JobFitPage() {
  return (
    <Container className="pb-24 pt-32">
      <JsonLd data={buildLd(build)} />
      <Link href="/builds" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft size={15} strokeWidth={1.75} aria-hidden /> All builds
      </Link>
      <p className="label mb-4">
        Day {build.day} · Tier {build.tier} · {build.date}
      </p>
      <h1 className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.02em]">{build.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{build.summary}</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {build.stack.map((t) => (
          <li key={t}>
            <Chip>{t}</Chip>
          </li>
        ))}
      </ul>

      <div className="mt-14">
        <JobFitAnalyzer />
      </div>

      <div className="mt-20 grid gap-12 md:grid-cols-2">
        <section>
          <h2 className="mb-4 font-serif text-3xl">How it works</h2>
          <ul className="grid gap-3 text-muted">
            {build.how.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-4 font-serif text-3xl">Limits, said plainly</h2>
          <ul className="grid gap-3 text-muted">
            {build.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
      </div>
    </Container>
  );
}
