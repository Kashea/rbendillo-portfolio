import type { z } from "zod";

// Free-tier LLM chain for the daily builds: Groq first (gpt-oss-120b; Llama 3.3 70B left the free plan in Aug 2026), Gemini second.
// Both keys live only on the server. If neither is set, or both fail, callers fall back
// to their deterministic in-browser engine and say so on screen.

export type LlmResult<T> = { ok: true; data: T; engine: string } | { ok: false; error: string; status: number };

const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

async function groq(system: string, user: string): Promise<string> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}`);
  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? "";
}

async function gemini(system: string, user: string): Promise<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": process.env.GEMINI_API_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const json = await res.json();
  return json.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
}

// Ask the chain for JSON that must pass the schema. The schema is described in the system prompt,
// and every reply is validated: a reply that does not parse counts as a failure and the next provider is tried.
export async function askJson<S extends z.ZodType>(system: string, user: string, schema: S): Promise<LlmResult<z.infer<S>>> {
  const providers: { name: string; key?: string; call: typeof groq }[] = [
    { name: `${GROQ_MODEL} on Groq`, key: process.env.GROQ_API_KEY, call: groq },
    { name: `${GEMINI_MODEL} on Google Gemini`, key: process.env.GEMINI_API_KEY, call: gemini },
  ];
  const active = providers.filter((p) => p.key);
  if (active.length === 0) return { ok: false, error: "AI mode is off on this deployment.", status: 503 };

  const failures: string[] = [];
  for (const p of active) {
    try {
      const text = await p.call(system, user);
      const parsed = schema.safeParse(JSON.parse(text));
      if (parsed.success) return { ok: true, data: parsed.data, engine: p.name };
      failures.push(`${p.name}: reply did not match the schema`);
    } catch (e) {
      failures.push(`${p.name}: ${e instanceof Error ? e.message : "failed"}`);
    }
  }
  console.error("LLM chain failed:", failures.join("; "));
  return { ok: false, error: "The free AI providers are busy or failed.", status: 502 };
}
