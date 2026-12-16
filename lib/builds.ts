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
    stack: ["Next.js", "TypeScript", "Groq (Llama 3.3 70B)", "Gemini", "Zod"],
    how: [
      "The rule-based engine runs entirely in the browser: 44 skills with aliases, each tagged required or nice-to-have from the sentence it appears in.",
      "Required skills count double in the score, so a missing must-have hurts more than a missing bonus.",
      "Ask AI sends both texts to a server route on free LLM tiers: Groq (Llama 3.3 70B) first, Google Gemini if Groq fails. Every reply must pass a Zod schema or the next provider is tried.",
      "If AI mode is off, rate-limited or fails, the page falls back to the rule-based result and names the engine that produced each result.",
    ],
    limits: [
      "The rule-based engine only knows the skills on its list; it cannot read years of experience from a CV.",
      "AI mode runs only when the deployment has a free Groq or Gemini key, within those free daily limits; inputs are capped at 12,000 characters each.",
      "When Gemini answers, text is sent on Google's free tier, which Google may use to improve its products. Do not paste anything you would not share.",
      "This site does not store or log the texts.",
    ],
  },
];
