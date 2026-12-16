import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { FitReport } from "@/lib/job-fit";

// Claude mode for the Job Fit Analyzer. It is off unless ANTHROPIC_API_KEY is set on the deployment,
// so a public visitor can never spend money by accident. The page falls back to the rule-based engine.

const MAX_CHARS = 12_000;

const Hit = z.object({
  skill: z.string(),
  group: z.string(),
  weight: z.enum(["required", "nice"]),
});

const Report = z.object({
  score: z.number().int().min(0).max(100),
  matched: z.array(Hit),
  missing: z.array(Hit),
  extra: z.array(z.string()),
  yearsAsks: z.array(z.object({ years: z.number().int(), context: z.string() })),
  notes: z.array(z.string()),
});

const SYSTEM = `You compare a candidate's CV with a job ad and report the fit.
Rules:
- Only count a skill as matched when the CV gives evidence for it. Never infer a skill the CV does not show.
- "required" means the ad says must/required or lists it without qualification; "nice" means bonus, preferred, a plus or advantage.
- missing lists every skill the ad asks for that the CV does not evidence.
- extra lists relevant CV skills the ad did not ask for (at most 8).
- yearsAsks quotes each years-of-experience demand from the ad.
- notes: 2 to 4 short, honest, practical sentences for the candidate. Never advise claiming a skill they lack.
- score is 0-100: the share of the ad's requirements the CV evidences, with required items counting double.`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Claude mode is off on this deployment." }, { status: 503 });
  }

  let body: { cv?: unknown; ad?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON with cv and ad." }, { status: 400 });
  }
  const cv = typeof body.cv === "string" ? body.cv.trim() : "";
  const ad = typeof body.ad === "string" ? body.ad.trim() : "";
  if (!cv || !ad) return Response.json({ error: "Both the CV and the job ad are needed." }, { status: 400 });
  if (cv.length > MAX_CHARS || ad.length > MAX_CHARS) {
    return Response.json({ error: `Keep each text under ${MAX_CHARS.toLocaleString()} characters.` }, { status: 413 });
  }

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(Report) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `<cv>\n${cv}\n</cv>\n\n<job_ad>\n${ad}\n</job_ad>`,
        },
      ],
    });

    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return Response.json({ error: "Claude did not return a report. Showing the rule-based result." }, { status: 502 });
    }
    const report: FitReport = { mode: "claude", ...response.parsed_output };
    return Response.json(report);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "Claude is busy. Try again in a minute." }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      return Response.json({ error: `Claude request failed (${error.status ?? "network"}).` }, { status: 502 });
    }
    throw error;
  }
}
