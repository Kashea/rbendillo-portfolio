"use client";

import { useState } from "react";
import { Sparkles, ScanSearch } from "lucide-react";
import { analyzeFit, type FitReport, type SkillHit } from "@/lib/job-fit";
import { cn } from "@/components/ui";

const SAMPLE_CV = `Full-stack developer and AI engineer. React, Next.js, Node.js and TypeScript.
Built a CRM end to end across 7 business areas: data model, access rules, 4 permission roles.
Built 27 n8n workflows integrating external services through REST APIs and webhooks.
Every deploy gated on 40 automated test suites; wrote 15 runbooks for release and rollback.
Deployed multitenant servers and application accounts on AWS. Vercel, Linux, Git/GitHub.
AI workflows in n8n with Claude: confidence gates, human approval, audit trail.
Uses Claude Code daily with line-by-line review. 15 years of L2 support and NOC work (production incidents).`;

const SAMPLE_AD = `Senior Full Stack Engineer (Remote)
Requirements:
- Strong TypeScript, React and Node.js; 4+ years building production web apps.
- Experience designing REST APIs and relational data models (Postgres preferred).
- Hands-on AWS and CI/CD pipelines; automated testing is part of how you work.
- You use AI coding tools and have shipped features that call LLM APIs.
Nice to have:
- Docker and Kubernetes. Experience with RAG or vector databases is a plus.
- Comfortable with on-call for production issues across time zones.`;

function HitList({ title, hits, tone }: { title: string; hits: SkillHit[]; tone: "good" | "gap" }) {
  return (
    <div>
      <p className="label mb-3">{title}</p>
      {hits.length === 0 ? (
        <p className="text-sm text-muted">None.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {hits.map((h) => (
            <li
              key={h.skill}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[0.75rem]",
                tone === "good" ? "border-accent/50 text-fg" : "border-border text-muted",
              )}
            >
              {h.skill}
              {h.weight === "nice" && <span className="ml-1 opacity-60">· nice</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function JobFitAnalyzer() {
  const [cv, setCv] = useState("");
  const [ad, setAd] = useState("");
  const [report, setReport] = useState<FitReport | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const ready = cv.trim().length > 0 && ad.trim().length > 0;

  function runRules() {
    setReport(analyzeFit(cv, ad));
    setStatus(null);
  }

  async function runClaude() {
    setBusy(true);
    setStatus("Asking Claude...");
    try {
      const res = await fetch("/api/job-fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, ad }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReport(analyzeFit(cv, ad));
        setStatus(`${data.error ?? "Claude mode failed."} Showing the rule-based result instead.`);
      } else {
        setReport(data as FitReport);
        setStatus(null);
      }
    } catch {
      setReport(analyzeFit(cv, ad));
      setStatus("Network error. Showing the rule-based result instead.");
    } finally {
      setBusy(false);
    }
  }

  const field =
    "min-h-56 w-full resize-y rounded-2xl border border-border bg-surface p-4 font-mono text-[0.8rem] leading-relaxed text-fg outline-none transition-colors focus:border-accent";

  return (
    <div className="grid gap-10">
      <div className="grid gap-6 md:grid-cols-2">
        <label className="grid gap-2">
          <span className="label">Your CV</span>
          <textarea className={field} value={cv} onChange={(e) => setCv(e.target.value)} placeholder="Paste your CV text" />
        </label>
        <label className="grid gap-2">
          <span className="label">The job ad</span>
          <textarea className={field} value={ad} onChange={(e) => setAd(e.target.value)} placeholder="Paste the job ad" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={runRules}
          disabled={!ready}
          className="btn-shine inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-[0.95rem] font-medium text-accent-ink transition-[filter] hover:brightness-110 disabled:opacity-40"
        >
          <ScanSearch size={16} strokeWidth={1.75} aria-hidden /> Analyze (in browser)
        </button>
        <button
          type="button"
          onClick={runClaude}
          disabled={!ready || busy}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-[0.95rem] text-fg transition-colors hover:border-fg/40 hover:bg-surface disabled:opacity-40"
        >
          <Sparkles size={16} strokeWidth={1.75} aria-hidden /> {busy ? "Asking Claude..." : "Ask Claude"}
        </button>
        <button
          type="button"
          onClick={() => {
            setCv(SAMPLE_CV);
            setAd(SAMPLE_AD);
            setReport(null);
          }}
          className="min-h-11 px-2 text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
        >
          Load a sample
        </button>
      </div>

      {status && <p className="text-sm text-muted" role="status">{status}</p>}

      {report && (
        <section aria-live="polite" className="grid gap-8 rounded-3xl border border-border p-6 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label mb-2">Fit score</p>
              <p className="font-serif text-6xl leading-none">
                {report.score}
                <span className="text-2xl text-muted">/100</span>
              </p>
            </div>
            <p className="font-mono text-[0.75rem] text-muted">
              {report.mode === "claude" ? "Analysed by Claude Opus 5.5" : "Rule-based engine, ran in your browser"}
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${report.score}%` }} />
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <HitList title="Matched" hits={report.matched} tone="good" />
            <HitList title="Missing" hits={report.missing} tone="gap" />
          </div>
          {report.yearsAsks.length > 0 && (
            <div>
              <p className="label mb-3">Years the ad asks for</p>
              <ul className="grid gap-1 text-sm text-muted">
                {report.yearsAsks.map((y) => (
                  <li key={y.context}>
                    <span className="font-mono text-fg">{y.years}+ yrs</span> · {y.context}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="label mb-3">Notes</p>
            <ul className="grid gap-2 text-[0.95rem]">
              {report.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
