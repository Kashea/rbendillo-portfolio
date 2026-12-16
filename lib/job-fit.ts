// Rule-based job-fit analysis. Runs in the browser with no API key and no network call.
// It only matches skills it can name, so it reports what it found and never guesses beyond that.

export type SkillHit = { skill: string; group: string; weight: "required" | "nice" };
export type YearsAsk = { years: number; context: string };

export type FitReport = {
  mode: "rules" | "llm";
  engine?: string; // which model answered, for AI mode
  score: number; // 0-100
  matched: SkillHit[];
  missing: SkillHit[];
  extra: string[]; // skills in the CV the ad did not ask for
  yearsAsks: YearsAsk[];
  notes: string[];
};

type SkillDef = { skill: string; group: string; pattern: RegExp };

const s = (skill: string, group: string, pattern: RegExp): SkillDef => ({ skill, group, pattern });

export const SKILLS: SkillDef[] = [
  s("TypeScript", "Languages", /\btypescript\b|\bts\b(?=[\s,/)])/i),
  s("JavaScript", "Languages", /\bjavascript\b|\bes6\b|\bjs\b(?=[\s,/)])/i),
  s("Python", "Languages", /\bpython\b/i),
  s("Go", "Languages", /\bgolang\b|\bgo\b(?= (?:language|developer|programming)|[,/)])/i),
  s("Java", "Languages", /\bjava\b(?!script)/i),
  s("C#", "Languages", /\bc#|\bc sharp\b/i),
  s("PHP", "Languages", /\bphp\b/i),
  s("SQL", "Languages", /\bsql\b/i),
  s("React", "Frontend", /\breact(?:\.js|js)?\b(?! native)/i),
  s("React Native", "Frontend", /\breact native\b/i),
  s("Next.js", "Frontend", /\bnext\.?js\b/i),
  s("Vue", "Frontend", /\bvue(?:\.js)?\b/i),
  s("Angular", "Frontend", /\bangular\b/i),
  s("Tailwind CSS", "Frontend", /\btailwind\b/i),
  s("Node.js", "Backend", /\bnode(?:\.js|js)?\b/i),
  s("REST APIs", "Backend", /\brest(?:ful)?\b(?: ?apis?)?/i),
  s("GraphQL", "Backend", /\bgraphql\b/i),
  s("Webhooks", "Backend", /\bwebhooks?\b/i),
  s(".NET", "Backend", /\.net\b|\basp\.net\b/i),
  s("Postgres", "Data", /\bpostgres(?:ql)?\b/i),
  s("MySQL", "Data", /\bmysql\b/i),
  s("MongoDB", "Data", /\bmongo(?:db)?\b/i),
  s("Redis", "Data", /\bredis\b/i),
  s("Data modelling", "Data", /\bdata model(?:l)?ing\b|\bschema design\b/i),
  s("AWS", "Cloud", /\baws\b|\bamazon web services\b|\blambda\b/i),
  s("Azure", "Cloud", /\bazure\b/i),
  s("GCP", "Cloud", /\bgcp\b|\bgoogle cloud\b/i),
  s("Vercel", "Cloud", /\bvercel\b/i),
  s("Docker", "Cloud", /\bdocker\b|\bcontaineri[sz]ation\b/i),
  s("Kubernetes", "Cloud", /\bkubernetes\b|\bk8s\b/i),
  s("CI/CD", "Delivery", /\bci\/cd\b|\bcontinuous (?:integration|delivery|deployment)\b|\bpipelines?\b/i),
  s("Git", "Delivery", /\bgit(?:hub|lab)?\b/i),
  s("Automated testing", "Delivery", /\b(?:automated |unit |integration |e2e )?test(?:ing| suites?)\b|\bjest\b|\bplaywright\b|\bcypress\b/i),
  s("Linux", "Delivery", /\blinux\b/i),
  s("LLM APIs", "AI", /\bllms?\b|\blarge language models?\b|\bopenai\b|\bclaude\b|\banthropic\b|\bgpt\b/i),
  s("AI agents", "AI", /\bai agents?\b|\bagentic\b|\bagents?\b(?= (?:workflow|system|framework))/i),
  s("RAG", "AI", /\brag\b|\bretrieval[- ]augmented\b|\bvector (?:database|db|store)s?\b|\bembeddings?\b/i),
  s("Prompt engineering", "AI", /\bprompt(?:s| engineering| design)\b/i),
  s("AI coding tools", "AI", /\bai[- ](?:powered |assisted )?(?:coding|code) (?:tools?|assistants?)\b|\bcopilot\b|\bcursor\b|\bclaude code\b/i),
  s("n8n / workflow automation", "AI", /\bn8n\b|\bzapier\b|\bmake\.com\b|\bpower automate\b|\bworkflow automation\b/i),
  s("LangChain", "AI", /\blangchain\b|\bllamaindex\b/i),
  s("Fine-tuning", "AI", /\bfine[- ]?tun(?:e|ing)\b/i),
  s("Production support", "Ways of working", /\bon[- ]call\b|\bproduction (?:issues|support|incidents)\b|\bincident\b|\btroubleshoot/i),
  s("Remote collaboration", "Ways of working", /\bremote (?:team|collaboration|communication|setup)\b|\basync(?:hronous)? communication\b|\btime ?zones?\b/i),
];

const NICE = /\b(nice to have|nice-to-have|bonus|a plus|advantage|preferred|ideally|desirable|good to have)\b/i;

// Split an ad into sentence-sized chunks so each skill can be tagged required or nice-to-have.
function chunks(text: string): string[] {
  return text
    .split(/\n+|(?<=[.;!?])\s+/)
    .map((c) => c.trim())
    .filter(Boolean);
}

function findSkills(text: string): Map<string, SkillDef> {
  const found = new Map<string, SkillDef>();
  for (const def of SKILLS) if (def.pattern.test(text)) found.set(def.skill, def);
  return found;
}

function weightIn(ad: string, def: SkillDef): "required" | "nice" {
  let nice = false;
  let required = false;
  let niceSection = false;
  for (const c of chunks(ad)) {
    if (/^(nice|bonus|preferred|desirable|good to have)/i.test(c)) niceSection = true;
    if (/^(requirements?|must|what you|you have|you will|key)/i.test(c)) niceSection = false;
    if (!def.pattern.test(c)) continue;
    // Judge the clause the skill sits in, so "(Postgres preferred)" does not soften the rest of the sentence.
    const clause = c.split(/[,;()]/).find((part) => def.pattern.test(part)) ?? c;
    if (niceSection || NICE.test(clause)) nice = true;
    else required = true;
  }
  return required || !nice ? "required" : "nice";
}

function yearsAsks(ad: string): YearsAsk[] {
  const out: YearsAsk[] = [];
  for (const c of chunks(ad)) {
    const m = c.match(/(\d{1,2})\s*\+?\s*(?:-\s*\d{1,2}\s*)?(?:years?|yrs?)/i);
    if (m) out.push({ years: Number(m[1]), context: c.length > 140 ? `${c.slice(0, 137)}...` : c });
  }
  return out.slice(0, 6);
}

export function analyzeFit(cv: string, ad: string): FitReport {
  const adSkills = findSkills(ad);
  const cvSkills = findSkills(cv);
  const matched: SkillHit[] = [];
  const missing: SkillHit[] = [];

  for (const def of adSkills.values()) {
    const hit = { skill: def.skill, group: def.group, weight: weightIn(ad, def) };
    (cvSkills.has(def.skill) ? matched : missing).push(hit);
  }

  const pts = (list: SkillHit[]) => list.reduce((n, h) => n + (h.weight === "required" ? 2 : 1), 0);
  const total = pts(matched) + pts(missing);
  const score = total === 0 ? 0 : Math.round((pts(matched) / total) * 100);
  const extra = [...cvSkills.keys()].filter((k) => !adSkills.has(k));
  const asks = yearsAsks(ad);

  const notes: string[] = [];
  const missReq = missing.filter((m) => m.weight === "required");
  if (total === 0) notes.push("No known skills found in the job ad. Paste the full requirements section.");
  if (missReq.length) notes.push(`Required skills not shown in the CV: ${missReq.map((m) => m.skill).join(", ")}. Say so honestly in the cover letter rather than claim them.`);
  if (asks.length) notes.push("The ad asks for a number of years. Answer with your true figure; this tool cannot read years from a CV reliably.");
  if (score >= 75) notes.push("Strong overlap. Lead the cover letter with the matched required skills.");
  else if (score >= 50) notes.push("Partial overlap. Apply if the missing items are learnable and say how you would close them.");
  else if (total > 0) notes.push("Low overlap on named skills. Check whether the role is really in your stack before tailoring documents.");

  return { mode: "rules", score, matched, missing, extra, yearsAsks: asks, notes };
}
