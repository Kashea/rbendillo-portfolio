// Daily AI builds: one small, working project at a time, newest first.
// Tiers follow a common AI-engineer portfolio path: tools, then pipelines, then agents.
export type Build = {
  day: number;
  slug: string;
  title: string;
  tier: "Tool" | "Pipeline" | "Agent";
  date: string; // YYYY-MM-DD, Philippine time
  summary: string;
  stack: string[];
  how: string[];
  limits: string[];
};

export const builds: Build[] = [
  {
    day: 1,
    slug: "job-fit-analyzer",
    title: "Job Fit Analyzer",
    tier: "Tool",
    date: "2026-12-16",
    summary:
      "Paste a CV and a job ad. It scores the fit, lists matched and missing skills, flags years-of-experience demands, and tells you honestly where the gaps are.",
    stack: ["Next.js", "TypeScript", "Claude API", "Zod structured outputs"],
    how: [
      "The rule-based engine runs entirely in the browser: 44 skills with aliases, each tagged required or nice-to-have from the sentence it appears in.",
      "Required skills count double in the score, so a missing must-have hurts more than a missing bonus.",
      "Ask Claude sends both texts to a server route that returns schema-validated JSON (Zod), with refusal fallback and typed error handling.",
      "If Claude is off, busy or fails, the page falls back to the rule-based result and says which engine produced it.",
    ],
    limits: [
      "The rule-based engine only knows the skills on its list; it cannot read years of experience from a CV.",
      "Claude mode runs only when the deployment has an API key, and inputs are capped at 12,000 characters each.",
      "Nothing is stored: the texts are not logged or saved.",
    ],
  },
];
