import { z } from "zod";
import { askJson } from "@/lib/llm";
import type { FitReport } from "@/lib/job-fit";

// AI mode for the Job Fit Analyzer, on free tiers: Groq first, then Gemini.
// Off unless GROQ_API_KEY or GEMINI_API_KEY is set; the page then uses the rule-based engine.

const MAX_CHARS = 12_000;

const Hit = z.object({
  skill: z.string(),
  group: z.string(),
  weight: z.enum(["required", "nice"]),
});

const Report = z.object({
  score: z.number().min(0).max(100),
  matched: z.array(Hit),
  missing: z.array(Hit),
  extra: z.array(z.string()),
  yearsAsks: z.array(z.object({ years: z.number(), context: z.string() })),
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
- score is an integer 0-100: the share of the ad's requirements the CV evidences, with required items counting double.
Reply with one JSON object only, exactly this shape:
{"score": number, "matched": [{"skill": string, "group": string, "weight": "required"|"nice"}], "missing": [same shape], "extra": [string], "yearsAsks": [{"years": number, "context": string}], "notes": [string]}`;

export async function POST(request: Request) {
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

  const result = await askJson(SYSTEM, `<cv>\n${cv}\n</cv>\n\n<job_ad>\n${ad}\n</job_ad>`, Report);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });

  const report: FitReport = { mode: "llm", engine: result.engine, ...result.data, score: Math.round(result.data.score) };
  return Response.json(report);
}
