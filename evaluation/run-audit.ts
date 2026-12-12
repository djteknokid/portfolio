/**
 * Wellversed Evaluation Audit Harness — Round 6
 *
 * Director v6.6 + Evaluator v5.2
 * Runs 3 topics × 6 cards (fishing regression + 2 new topics).
 * Key Round 6 additions:
 *   - Flag cards where evaluator identifies a defensible alternative answer
 *     but criticalFailure=false (ambiguity-without-failure detection).
 *   - Journey payoff summary per session (distinct vs repeated learning claims).
 *   - Separate factualVerificationNeeded report section.
 *   - Mechanics distribution and structural failure counts in header.
 * Structural schema validation runs before any evaluation call.
 * All scores recalculated deterministically in TypeScript.
 * Writes:
 *   evaluation/r6-audit-<timestamp>.json   — full machine-readable audit
 *   evaluation/r6-audit-<timestamp>.md     — human-readable report
 */

import OpenAI from "openai";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { DIRECTOR_PROMPT } from "../app/api/nuggets/interests/director-prompt";
import { EVALUATOR_PROMPT } from "../app/api/nuggets/interests/evaluator-prompt";
import { INTENT_INTERPRETER_PROMPT } from "../app/api/nuggets/interests/intent-prompt";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Types ────────────────────────────────────────────────────────────────────

type SessionIntent = {
  topic: string;
  normalizedKeyword: string;
  learningIntent: string;
  intentSource: string;
  learningOrientation: string;
  startingFamiliarity: string;
  desiredOutcome: string;
  startingFocus: string;
  preferredMedia: string[];
  avoidDrift: string[];
};

type RawScores = {
  beginnerAccessibility: number | null;
  logicalValidity: number | null;
  engagementCreativity: number | null;
  learningValue: number | null;
  intentAlignment: number | null;
  nextQuestionQuality: number | null;
};

type EvalResult = {
  scores: RawScores;
  scoreEvidence: Record<string, string>;
  weightedScore: number | null;
  questionQualityScore: number | null;
  journeyQualityScore: number | null;
  criticalFailure: boolean;
  criticalFailureReasons: string[];
  nextDirections: { type: string; score: number; reason: string }[];
  multimediaOpportunity: { recommended: boolean; type: string; reason: string };
  factualVerificationNeeded: boolean;
  strengths: string[];
  issues: string[];
  topImprovement: string;
  verdict: string;
};

type SchemaFailure = {
  field: string;
  rule: string;
  found: string;
};

type PriorCard = {
  question: string;
  knowledgeReveal: string;
  conversationTakeaway: string;
};

type CardRecord = {
  sessionTopic: string;
  cardIndex: number;
  topicString: string;
  currentFocus: string | null;
  priorQuestions: string[];
  priorCards: PriorCard[];
  priorTopics: string[];
  card: Record<string, unknown>;
  nextDirections: { type: string; label: string; description: string; topic: string }[];
  schemaFailures: SchemaFailure[];
  llmEval: EvalResult | null;
  codeScores: {
    weightedScore: number | null;
    questionQualityScore: number | null;
    journeyQualityScore: number | null;
    verdict: string;
  };
  discrepancies: string[];
};

// ─── Schema validation (v5 EVALUATION HARNESS REQUIREMENT) ───────────────────
// Runs before any LLM grading. Unplayable cards are NOT silently repaired.

function validateSchema(card: Record<string, unknown>): SchemaFailure[] {
  const failures: SchemaFailure[] = [];

  const str = (v: unknown): boolean => typeof v === "string" && v.trim().length > 0;
  const arr = (v: unknown): v is unknown[] => Array.isArray(v);

  // Universal required fields
  for (const f of ["id", "question", "mechanic", "topic", "knowledgeReveal", "conversationTakeaway"]) {
    if (!str(card[f])) failures.push({ field: f, rule: "required nonempty string", found: JSON.stringify(card[f]) });
  }

  const mechanic = card.mechanic as string;

  if (mechanic === "matching") {
    const pairs = card.pairs as Record<string, unknown>[] | undefined;
    if (!arr(pairs) || pairs.length !== 4) {
      failures.push({ field: "pairs", rule: "exactly 4 pair objects", found: `length=${arr(pairs) ? pairs!.length : "missing"}` });
    } else {
      const ids = new Set<string>();
      const rights = new Set<string>();
      pairs.forEach((p, i) => {
        if (!str(p.id))    failures.push({ field: `pairs[${i}].id`,    rule: "nonempty string", found: JSON.stringify(p.id) });
        if (!str(p.left))  failures.push({ field: `pairs[${i}].left`,  rule: "nonempty string", found: JSON.stringify(p.left) });
        if (!str(p.right)) failures.push({ field: `pairs[${i}].right`, rule: "nonempty string", found: JSON.stringify(p.right) });
        if (str(p.id)) {
          if (ids.has(p.id as string)) failures.push({ field: `pairs[${i}].id`, rule: "unique id", found: `duplicate: ${p.id}` });
          ids.add(p.id as string);
        }
        if (str(p.right)) {
          if (rights.has(p.right as string)) failures.push({ field: `pairs[${i}].right`, rule: "unique right value", found: `duplicate: ${p.right}` });
          rights.add(p.right as string);
        }
      });
    }
  } else if (mechanic === "image-matching") {
    const pairs = card.pairs as Record<string, unknown>[] | undefined;
    if (!arr(pairs) || pairs.length !== 4) {
      failures.push({ field: "pairs", rule: "exactly 4 pair objects", found: `length=${arr(pairs) ? pairs!.length : "missing"}` });
    } else {
      const ids = new Set<string>();
      pairs.forEach((p, i) => {
        if (!str(p.id))         failures.push({ field: `pairs[${i}].id`,         rule: "nonempty string", found: JSON.stringify(p.id) });
        if (!str(p.searchTerm)) failures.push({ field: `pairs[${i}].searchTerm`, rule: "nonempty string", found: JSON.stringify(p.searchTerm) });
        if (!str(p.right))      failures.push({ field: `pairs[${i}].right`,      rule: "nonempty string", found: JSON.stringify(p.right) });
        if (str(p.id)) {
          if (ids.has(p.id as string)) failures.push({ field: `pairs[${i}].id`, rule: "unique id", found: `duplicate: ${p.id}` });
          ids.add(p.id as string);
        }
      });
    }
  } else if (mechanic === "grouping") {
    const zones = card.zones as Record<string, unknown>[] | undefined;
    const items = card.items as Record<string, unknown>[] | undefined;
    if (!arr(zones) || zones.length < 2 || zones.length > 3) {
      failures.push({ field: "zones", rule: "2–3 zone objects", found: `length=${arr(zones) ? zones!.length : "missing"}` });
    } else {
      zones.forEach((z, i) => {
        if (!str(z.id))    failures.push({ field: `zones[${i}].id`,    rule: "nonempty string", found: JSON.stringify(z.id) });
        if (!str(z.label)) failures.push({ field: `zones[${i}].label`, rule: "nonempty string", found: JSON.stringify(z.label) });
      });
    }
    if (!arr(items) || items.length < 6 || items.length > 8) {
      failures.push({ field: "items", rule: "6–8 item objects", found: `length=${arr(items) ? items!.length : "missing"}` });
    } else {
      const zoneIds = new Set((arr(zones) ? zones! : []).map(z => z.id as string));
      const perZone: Record<string, number> = {};
      items.forEach((it, i) => {
        if (!str(it.id))           failures.push({ field: `items[${i}].id`,           rule: "nonempty string", found: JSON.stringify(it.id) });
        if (!str(it.label))        failures.push({ field: `items[${i}].label`,        rule: "nonempty string", found: JSON.stringify(it.label) });
        if (!str(it.correctGroup)) failures.push({ field: `items[${i}].correctGroup`, rule: "nonempty string", found: JSON.stringify(it.correctGroup) });
        else if (!zoneIds.has(it.correctGroup as string)) {
          failures.push({ field: `items[${i}].correctGroup`, rule: "references existing zone id", found: `"${it.correctGroup}" not in zones` });
        } else {
          perZone[it.correctGroup as string] = (perZone[it.correctGroup as string] ?? 0) + 1;
        }
      });
      for (const [zid, count] of Object.entries(perZone)) {
        if (count < 2) failures.push({ field: "grouping distribution", rule: ">=2 items per zone", found: `zone "${zid}" has ${count} item(s)` });
      }
    }
  } else if (mechanic === "sequence") {
    const seq = (card.sequence ?? card.steps) as Record<string, unknown>[] | undefined;
    if (!arr(seq) || seq.length < 4 || seq.length > 5) {
      failures.push({ field: "sequence", rule: "4–5 step objects", found: `length=${arr(seq) ? seq!.length : "missing"}` });
    } else {
      seq.forEach((s, i) => {
        if (!str(s.id))   failures.push({ field: `sequence[${i}].id`,   rule: "nonempty string", found: JSON.stringify(s.id) });
        if (!str(s.text)) failures.push({ field: `sequence[${i}].text`, rule: "nonempty string", found: JSON.stringify(s.text) });
      });
    }
  } else if (mechanic === "multiple-choice") {
    const opts = card.options as Record<string, unknown>[] | undefined;
    const correctIds = card.correctIds as string[] | undefined;
    if (!arr(opts) || opts.length !== 4) {
      failures.push({ field: "options", rule: "exactly 4 option objects", found: `length=${arr(opts) ? opts!.length : "missing"}` });
    } else {
      opts.forEach((o, i) => {
        if (!str(o.id))   failures.push({ field: `options[${i}].id`,   rule: "nonempty string", found: JSON.stringify(o.id) });
        if (!str(o.text)) failures.push({ field: `options[${i}].text`, rule: "nonempty string", found: JSON.stringify(o.text) });
      });
    }
    if (!arr(correctIds) || correctIds.length !== 1) {
      failures.push({ field: "correctIds", rule: "array with exactly 1 option id", found: JSON.stringify(correctIds) });
    } else if (arr(opts)) {
      const optIds = new Set((opts as Record<string, unknown>[]).map(o => o.id as string));
      if (!optIds.has(correctIds[0])) {
        failures.push({ field: "correctIds[0]", rule: "id must exist in options", found: `"${correctIds[0]}" not found` });
      }
    }
  } else if (mechanic) {
    failures.push({ field: "mechanic", rule: "known mechanic type", found: `"${mechanic}" is not a recognized mechanic` });
  }

  // nextDirections at card level: validated structurally in the harness separately
  return failures;
}

function validateNextDirections(
  nextDirs: unknown
): SchemaFailure[] {
  const failures: SchemaFailure[] = [];
  if (!Array.isArray(nextDirs) || nextDirs.length !== 3) {
    failures.push({ field: "nextDirections", rule: "exactly 3 direction objects", found: `length=${Array.isArray(nextDirs) ? nextDirs.length : "missing"}` });
    return failures;
  }
  const types = new Set(["deeper", "connection", "surprise"]);
  (nextDirs as Record<string, unknown>[]).forEach((d, i) => {
    for (const f of ["type", "label", "description", "topic"]) {
      if (typeof d[f] !== "string" || (d[f] as string).trim().length === 0)
        failures.push({ field: `nextDirections[${i}].${f}`, rule: "nonempty string", found: JSON.stringify(d[f]) });
    }
    if (typeof d.type === "string" && !types.has(d.type))
      failures.push({ field: `nextDirections[${i}].type`, rule: "deeper|connection|surprise", found: `"${d.type}"` });
  });
  return failures;
}

// ─── Score recalculation (v5 formulas — same as v4, do not trust LLM) ────────

function roundHalfUp(x: number): number {
  return Math.floor(x + 0.5);
}

function recalculate(
  scores: RawScores,
  criticalFailure: boolean,
  structuralFailure: boolean
): {
  weightedScore: number | null;
  questionQualityScore: number | null;
  journeyQualityScore: number | null;
  verdict: string;
} {
  if (structuralFailure) {
    return { weightedScore: null, questionQualityScore: null, journeyQualityScore: null, verdict: "poor" };
  }

  const { beginnerAccessibility: A, logicalValidity: V, engagementCreativity: E,
          learningValue: L, intentAlignment: I, nextQuestionQuality: N } = scores;

  if (A == null || V == null || E == null || L == null || I == null || N == null) {
    return { weightedScore: null, questionQualityScore: null, journeyQualityScore: null, verdict: "insufficient_evidence" };
  }

  const weightedScore        = roundHalfUp((15*A + 20*V + 15*E + 20*L + 15*I + 15*N) / 5);
  const questionQualityScore = roundHalfUp((15*A + 20*V + 15*E + 20*L) / 3.5);
  const journeyQualityScore  = roundHalfUp((I + N) * 10);

  let verdict: string;
  if (criticalFailure) {
    verdict = "poor";
  } else if (weightedScore >= 85) {
    verdict = "excellent";
  } else if (weightedScore >= 75) {
    verdict = "good";
  } else if (weightedScore >= 60) {
    verdict = "needs_improvement";
  } else {
    verdict = "poor";
  }

  if (!criticalFailure) {
    if (N < 4 && verdict === "excellent") verdict = "good";
    if ((V < 3 || L < 3) && (verdict === "excellent" || verdict === "good")) verdict = "needs_improvement";
  }

  return { weightedScore, questionQualityScore, journeyQualityScore, verdict };
}

function findDiscrepancies(llm: EvalResult, code: ReturnType<typeof recalculate>): string[] {
  const d: string[] = [];
  if (llm.weightedScore !== null && code.weightedScore !== null && llm.weightedScore !== code.weightedScore)
    d.push(`weightedScore: LLM=${llm.weightedScore} CODE=${code.weightedScore}`);
  if (llm.questionQualityScore !== null && code.questionQualityScore !== null && llm.questionQualityScore !== code.questionQualityScore)
    d.push(`questionQualityScore: LLM=${llm.questionQualityScore} CODE=${code.questionQualityScore}`);
  if (llm.journeyQualityScore !== null && code.journeyQualityScore !== null && llm.journeyQualityScore !== code.journeyQualityScore)
    d.push(`journeyQualityScore: LLM=${llm.journeyQualityScore} CODE=${code.journeyQualityScore}`);
  if (llm.verdict !== code.verdict)
    d.push(`verdict: LLM=${llm.verdict} CODE=${code.verdict}`);
  return d;
}

// ─── API calls ────────────────────────────────────────────────────────────────

async function interpretIntent(topic: string): Promise<SessionIntent | null> {
  try {
    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: INTENT_INTERPRETER_PROMPT },
        { role: "user", content: `Topic: "${topic}"` },
      ],
      max_tokens: 400,
      temperature: 0,
      response_format: { type: "json_object" },
    });
    return JSON.parse(res.choices[0].message.content ?? "{}");
  } catch { return null; }
}

async function generateCard(
  topic: string,
  history: string[],
  completedQuestions: string[],
  recentMechanics: string[],
  intent: SessionIntent | null,
  currentFocus: string | null
): Promise<Record<string, unknown>> {
  const historyClause = history.length > 0
    ? `\nTopics already explored: ${history.join(", ")}` : "";
  const completedClause = completedQuestions.length > 0
    ? `\nCompleted questions (do not repeat or structurally duplicate):\n${completedQuestions.slice(-20).map(q => `- "${q}"`).join("\n")}` : "";
  const mechanicsClause = recentMechanics.length > 0
    ? `\nRecent mechanics: ${recentMechanics.slice(-3).join(", ")}. Prefer variety.`
    : "\nFirst card — prefer image-matching, matching, grouping, or sequence.";
  const depthClause = history.length === 0
    ? "\nSession depth: FIRST question — beginner level."
    : history.length <= 2
    ? `\nSession depth: early (${history.length} in) — introduce one new concept.`
    : `\nSession depth: ${history.length} in — specialist content appropriate.`;
  const intentClause = intent ? `\nLearning context:
- Original intent: ${intent.learningIntent}
- Orientation: ${intent.learningOrientation}
- Desired outcome: ${intent.desiredOutcome}
- Current focus: ${currentFocus ?? intent.startingFocus}
- Latest choice: ${topic}
- Avoid drifting into (advisory): ${intent.avoidDrift.join(", ")}
Priority: latest choice > current focus > original intent.` : "";

  const prompt = `The learner wants to explore: "${topic}"
${historyClause}${completedClause}${mechanicsClause}${depthClause}${intentClause}

Generate one high-quality question card and three next directions.`;

  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: DIRECTOR_PROMPT },
      { role: "user", content: prompt },
    ],
    max_tokens: 2500,
    temperature: 0.85,
  });

  const raw = (res.choices[0].message.content ?? "{}")
    .replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  return JSON.parse(raw);
}

async function evaluateCard(
  card: Record<string, unknown>,
  nextDirections: unknown[],
  topic: string,
  intent: SessionIntent | null,
  currentFocus: string | null,
  sessionDepth: number,
  priorCards: PriorCard[]
): Promise<EvalResult> {
  const priorBlock = priorCards.length > 0
    ? priorCards.slice(-6).map((p, i) =>
        `${i + 1}. "${p.question}"\n   Reveal: ${p.knowledgeReveal}\n   Takeaway: ${p.conversationTakeaway}`
      ).join("\n")
    : "None";

  const userPrompt = `## Evaluation Input

**Original user learning request:** ${topic}
**Interpreted learning intent:** ${intent?.learningIntent ?? "Not available"}
**Learning orientation:** ${intent?.learningOrientation ?? "Not available"}
**Desired outcome:** ${intent?.desiredOutcome ?? "Not available"}
**Current focus:** ${currentFocus ?? intent?.startingFocus ?? "Not available"}
**Session depth:** ${sessionDepth} questions answered
**Avoid drifting into (advisory):** ${intent?.avoidDrift?.join(", ") ?? "None"}

**Generated question title:** ${card.question}
**Game mechanic:** ${card.mechanic}
**Full playable content (complete JSON):**
${JSON.stringify(card, null, 2)}

**Three next-question directions:**
${(nextDirections as {type:string;description:string}[]).map((d, i) => `${i+1}. [${d.type.toUpperCase()}] ${d.description}`).join("\n")}

**Prior completed cards (question + reveal + takeaway, for journey novelty audit):**
${priorBlock}`;

  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: EVALUATOR_PROMPT },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 1500,
    temperature: 0,
    response_format: { type: "json_object" },
  });

  return JSON.parse(res.choices[0].message.content ?? "{}") as EvalResult;
}

// ─── Markdown renderer ────────────────────────────────────────────────────────

function renderCardContent(card: Record<string, unknown>): string {
  const mechanic = card.mechanic as string;
  const lines: string[] = [];

  if (mechanic === "matching" || mechanic === "image-matching") {
    const pairs = card.pairs as {left?:string;searchTerm?:string;right?:string}[] | undefined;
    if (pairs?.length) {
      lines.push("**Pairs:**");
      for (const p of pairs) lines.push(`  - ${p.left ?? p.searchTerm} → ${p.right}`);
    }
  } else if (mechanic === "grouping") {
    const zones = card.zones as {id:string;label:string}[] | undefined;
    const items = card.items as {label:string;correctGroup:string}[] | undefined;
    if (zones && items) {
      lines.push("**Groups:**");
      for (const z of zones) {
        const members = items.filter(it => it.correctGroup === z.id).map(it => it.label);
        lines.push(`  - [${z.label}]: ${members.join(", ")}`);
      }
    }
  } else if (mechanic === "sequence") {
    const steps = (card.sequence ?? card.steps) as {text:string}[] | undefined;
    if (steps?.length) {
      lines.push("**Sequence:**");
      steps.forEach((s, i) => lines.push(`  ${i+1}. ${s.text}`));
    }
  } else if (mechanic === "multiple-choice") {
    const opts = card.options as {id:string;text:string}[] | undefined;
    const correct = card.correctIds as string[] | undefined;
    if (opts) {
      lines.push("**Options:**");
      for (const o of opts) lines.push(`  ${correct?.includes(o.id) ? "✓" : "✗"} ${o.text}`);
    }
  }
  return lines.join("\n");
}

function renderSchemaBlock(failures: SchemaFailure[]): string {
  if (failures.length === 0) return "";
  const lines = failures.map(f => `  - \`${f.field}\`: ${f.rule} — found: ${f.found}`);
  return `**🔴 STRUCTURAL FAILURES (${failures.length}) — card is unplayable:**\n${lines.join("\n")}\n`;
}

function renderMarkdownEntry(r: CardRecord): string {
  const code = r.codeScores;
  const llm = r.llmEval;
  const s = (v: number | null | undefined) => v != null ? `${v}/5` : "—";
  const isStructuralFailure = r.schemaFailures.length > 0;

  const discrepancyBlock = r.discrepancies.length > 0
    ? `\n⚠️ **DISCREPANCIES (LLM vs code):** ${r.discrepancies.join(" | ")}`
    : "";

  const statusBadge = isStructuralFailure
    ? "🔴 UNPLAYABLE"
    : llm?.criticalFailure ? "⛔ CRITICAL FAILURE"
    : `✅ ${code.verdict.toUpperCase()}`;

  const nextEvalBlock = (llm?.nextDirections ?? []).map(d =>
    `  - [${d.type.toUpperCase()}] score ${d.score}/5 — ${d.reason}`
  ).join("\n");

  const scoreRow = llm
    ? `| ${s(llm.scores?.beginnerAccessibility)} | ${s(llm.scores?.logicalValidity)} | ${s(llm.scores?.engagementCreativity)} | ${s(llm.scores?.learningValue)} | ${s(llm.scores?.intentAlignment)} | ${s(llm.scores?.nextQuestionQuality)} |`
    : "| — | — | — | — | — | — |";

  return `
## [${r.sessionTopic.toUpperCase()} — Card ${r.cardIndex + 1}] ${r.card.question ?? "(missing question)"}
**Mechanic:** ${r.card.mechanic ?? "?"}  |  **Depth:** ${r.cardIndex}  |  **Focus:** ${r.currentFocus ?? "—"}  |  **Status:** ${statusBadge}
**Verdict (code):** ${code.verdict}  |  **Weighted (code):** ${code.weightedScore ?? "—"}/100  |  **Q-score:** ${code.questionQualityScore ?? "—"}/100  |  **Journey:** ${code.journeyQualityScore ?? "—"}/100${discrepancyBlock}

${renderSchemaBlock(r.schemaFailures)}
| Accessibility | Validity | Engagement | Learning | Alignment | NextQ |
| ${scoreRow}

${renderCardContent(r.card)}

**Knowledge Reveal:** ${r.card.knowledgeReveal ?? "—"}
**Conversation Takeaway:** ${r.card.conversationTakeaway ?? "—"}

**Next directions offered:**
${r.nextDirections?.map(d => `  - [${d.type.toUpperCase()}] "${d.description}"`).join("\n") ?? "  (none)"}

${llm ? `**Evaluator scores per direction:**
${nextEvalBlock}

**Score evidence:**
${Object.entries(llm.scoreEvidence ?? {}).map(([k,v]) => `  - ${k}: ${v}`).join("\n")}

${llm.criticalFailure ? `**⛔ CRITICAL FAILURE:** ${llm.criticalFailureReasons?.join("; ")}` : ""}
${llm.factualVerificationNeeded ? "**⚠ Factual verification needed**" : ""}
${llm.multimediaOpportunity?.recommended ? `**Multimedia opportunity:** ${llm.multimediaOpportunity.type} — ${llm.multimediaOpportunity.reason}` : ""}
${(llm.strengths ?? []).length > 0 ? `**Strengths:** ${llm.strengths.map(s => `\n  - ${s}`).join("")}` : ""}
${(llm.issues ?? []).length > 0 ? `**Issues:** ${llm.issues.map(i => `\n  - ${i}`).join("")}` : ""}
**Top improvement:** ${llm.topImprovement}` : "*(structural failure — evaluator not called)*"}

**Prior cards for this session (question + reveal + takeaway):**
${r.priorCards.length > 0
  ? r.priorCards.map((p, i) =>
      `  ${i+1}. "${p.question}"\n     Reveal: ${p.knowledgeReveal}\n     Takeaway: ${p.conversationTakeaway}`
    ).join("\n")
  : "  (none — first card)"}

---`;
}

// ─── Session runner ────────────────────────────────────────────────────────────

const SESSIONS: {
  seed: string;
  startPill: string | null;
  directions: readonly ("deeper"|"connection"|"surprise")[];
  note: string;
}[] = [
  {
    seed: "fishing",
    startPill: "Techniques",
    directions: ["deeper","connection","deeper","surprise","connection"],
    note: "Regression topic — practical, beginner, repeated from Rounds 3–5",
  },
  {
    seed: "origami",
    startPill: null,
    directions: ["deeper","connection","deeper","surprise","connection"],
    note: "New topic — conceptual/practical, geometry + tradition + technique, visual",
  },
  {
    seed: "volcanoes",
    startPill: null,
    directions: ["deeper","connection","deeper","surprise","connection"],
    note: "New topic — conceptual, geology + geography + history, dramatic events and mechanisms",
  },
];

async function runSession(cfg: typeof SESSIONS[0]): Promise<CardRecord[]> {
  console.log(`\n${"=".repeat(60)}\nTOPIC: ${cfg.seed.toUpperCase()}  (${cfg.note})\n${"=".repeat(60)}`);

  const intent = await interpretIntent(cfg.seed);
  console.log(`Intent: ${intent?.learningOrientation} — ${intent?.desiredOutcome?.slice(0,70)}`);

  const startPill = cfg.startPill ?? cfg.seed;
  let topic = `${cfg.seed} — ${startPill}`;

  const history: string[] = [];
  const completed: string[] = [];
  const priorCards: PriorCard[] = [];
  const mechanics: string[] = [];
  let currentFocus: string | null = null;
  const records: CardRecord[] = [];

  for (let i = 0; i < 6; i++) {
    console.log(`\n  Card ${i+1}: ${topic}`);

    // Generate
    let data: Record<string, unknown>;
    try {
      data = await generateCard(topic, history, completed, mechanics, intent, currentFocus);
    } catch (e) {
      console.log(`  [generation failed] ${e}`);
      break;
    }

    const card = data.card as Record<string, unknown>;
    const nextDirs = data.nextDirections as CardRecord["nextDirections"];

    if (!card) { console.log("  [no card returned]"); break; }
    console.log(`  [${card.mechanic ?? "?"}] ${String(card.question ?? "").slice(0, 80)}`);

    // ── Schema validation (before any evaluation) ────────────────────────────
    const schemaFailures = [
      ...validateSchema(card),
      ...validateNextDirections(nextDirs),
    ];

    if (schemaFailures.length > 0) {
      console.log(`  🔴 SCHEMA FAILURES (${schemaFailures.length}): ${schemaFailures.map(f => f.field).join(", ")}`);
    }

    // ── Evaluate (only if structurally valid — v5 requirement) ───────────────
    let llmEval: EvalResult | null = null;
    let codeScores: ReturnType<typeof recalculate>;
    let discrepancies: string[] = [];

    if (schemaFailures.length === 0) {
      console.log(`  Evaluating...`);
      llmEval = await evaluateCard(card, nextDirs, topic, intent, currentFocus, i, priorCards);
      codeScores = recalculate(llmEval.scores, llmEval.criticalFailure, false);
      discrepancies = findDiscrepancies(llmEval, codeScores);
      if (discrepancies.length > 0) console.log(`  ⚠ Discrepancies: ${discrepancies.join(", ")}`);
      console.log(`  Score: ${codeScores.weightedScore} (${codeScores.verdict}) | Q:${codeScores.questionQualityScore} J:${codeScores.journeyQualityScore}`);
    } else {
      codeScores = recalculate({ beginnerAccessibility: null, logicalValidity: null, engagementCreativity: null, learningValue: null, intentAlignment: null, nextQuestionQuality: null }, false, true);
      console.log(`  Skipping evaluation — unplayable card.`);
    }

    records.push({
      sessionTopic: cfg.seed,
      cardIndex: i,
      topicString: topic,
      currentFocus,
      priorQuestions: [...completed],
      priorCards: [...priorCards],
      priorTopics: [...history],
      card,
      nextDirections: nextDirs ?? [],
      schemaFailures,
      llmEval,
      codeScores,
      discrepancies,
    });

    // Advance session state
    history.push(topic);
    if (card.question) {
      completed.push(card.question as string);
      priorCards.push({
        question: card.question as string,
        knowledgeReveal: (card.knowledgeReveal as string) ?? "",
        conversationTakeaway: (card.conversationTakeaway as string) ?? "",
      });
    }
    if (card.mechanic) {
      mechanics.push(card.mechanic as string);
      if (mechanics.length > 3) mechanics.splice(0, mechanics.length - 3);
    }

    // Pick next direction
    const pickType = i < cfg.directions.length ? cfg.directions[i] : "deeper";
    const chosen = nextDirs?.find(d => d.type === pickType) ?? nextDirs?.[0];
    if (!chosen) { console.log("  [no next direction]"); break; }

    console.log(`  → [${chosen.type}] ${chosen.description.slice(0, 70)}`);
    currentFocus = topic;
    topic = `${cfg.seed} — ${chosen.topic}`;

    await new Promise(r => setTimeout(r, 1500));
  }

  return records;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const allRecords: CardRecord[] = [];

  for (const cfg of SESSIONS) {
    const records = await runSession(cfg);
    allRecords.push(...records);
  }

  const evalDir = join(process.cwd(), "evaluation");
  await mkdir(evalDir, { recursive: true });

  const ts = new Date().toISOString().replace(/[:.]/g, "-").substring(0, 19);

  // Full JSON audit (complete card JSON preserved — v5 requirement)
  const jsonPath = join(evalDir, `r6-audit-${ts}.json`);
  await writeFile(jsonPath, JSON.stringify(allRecords, null, 2), "utf-8");
  console.log(`\nJSON audit written: ${jsonPath}`);

  // Markdown report
  const mdPath = join(evalDir, `r6-audit-${ts}.md`);

  const structuralFailureCount = allRecords.filter(r => r.schemaFailures.length > 0).length;
  const discrepancyCount       = allRecords.filter(r => r.discrepancies.length > 0).length;
  const criticalCount          = allRecords.filter(r => r.llmEval?.criticalFailure).length;
  const scoredCards            = allRecords.filter(r => r.codeScores.weightedScore !== null);
  const avgScore               = scoredCards.length > 0
    ? Math.round(scoredCards.reduce((s, r) => s + r.codeScores.weightedScore!, 0) / scoredCards.length)
    : 0;

  const summary = allRecords.map(r => {
    const c = r.codeScores;
    const structural = r.schemaFailures.length > 0 ? ` 🔴 SCHEMA(${r.schemaFailures.length})` : "";
    const disc = r.discrepancies.length > 0 ? ` ⚠️ ${r.discrepancies.join(", ")}` : "";
    return `| ${r.sessionTopic} | ${r.cardIndex+1} | ${String(r.card.question ?? "").slice(0,55)} | ${r.card.mechanic ?? "?"} | ${c.weightedScore ?? "—"} | ${c.questionQualityScore ?? "—"} | ${c.journeyQualityScore ?? "—"} | ${c.verdict}${structural}${disc} |`;
  }).join("\n");

  const mechanicBreakdown = (() => {
    const counts: Record<string, number> = {};
    for (const r of allRecords) {
      const m = String(r.card.mechanic ?? "unknown");
      counts[m] = (counts[m] ?? 0) + 1;
    }
    return Object.entries(counts).sort(([,a],[,b]) => b-a)
      .map(([m, n]) => `${m}: ${n}`).join("  |  ");
  })();

  const verdictBreakdown = (() => {
    const counts: Record<string, number> = {};
    for (const r of allRecords) {
      const v = r.codeScores.verdict;
      counts[v] = (counts[v] ?? 0) + 1;
    }
    return Object.entries(counts).sort(([,a],[,b]) => b-a)
      .map(([v, n]) => `${v}: ${n}`).join("  |  ");
  })();

  // ── NEW R6: Ambiguity-without-failure detection ─────────────────────────────
  // Cards where evaluator described a competing answer but set criticalFailure=false.
  // Heuristic: issues array mentions "defensible", "also correct", "both", "ambiguous",
  // "could also", "can also", "reasonable", "alternative", or "competing" and criticalFailure=false.
  const ambiguityKeywords = /defensible|also correct|both .* correct|ambiguous|could also|can also|competing answer|alternative answer|nonexclusive/i;
  const ambiguityWithoutFailure = allRecords.filter(r => {
    if (!r.llmEval || r.llmEval.criticalFailure) return false;
    const text = [
      ...(r.llmEval.issues ?? []),
      r.llmEval.scoreEvidence?.logicalValidity ?? "",
      ...(r.llmEval.criticalFailureReasons ?? []),
    ].join(" ");
    return ambiguityKeywords.test(text);
  });

  const ambiguitySection = ambiguityWithoutFailure.length > 0
    ? `## ⚠️ Ambiguity-Without-Failure Cases (${ambiguityWithoutFailure.length})

These cards had evaluator language suggesting a competing answer but \`criticalFailure=false\`.
This may indicate the v5.2 exclusivity-decision rule was not fully applied.

${ambiguityWithoutFailure.map(r => {
  const issues = (r.llmEval!.issues ?? []).filter(i => ambiguityKeywords.test(i));
  const validityEvidence = r.llmEval!.scoreEvidence?.logicalValidity ?? "";
  return `### [${r.sessionTopic.toUpperCase()} — Card ${r.cardIndex + 1}] ${r.card.question ?? "(missing)"}
**Verdict (code):** ${r.codeScores.verdict}  |  **logicalValidity:** ${r.llmEval!.scores.logicalValidity}/5
**logicalValidity evidence:** "${validityEvidence}"
**Flagged issues:**
${issues.length > 0 ? issues.map(i => `  - ${i}`).join("\n") : "  (see logicalValidity evidence above)"}
`;
}).join("\n---\n")}`
    : `## ⚠️ Ambiguity-Without-Failure Cases

None detected — all cards with competing-answer language had \`criticalFailure=true\` as required.

`;

  // ── NEW R6: Journey payoff summary per session ──────────────────────────────
  // For each session, list the conversationTakeaway per card and flag near-duplicates.
  const sessionNames = [...new Set(allRecords.map(r => r.sessionTopic))];

  const journeyPayoffSummary = sessionNames.map(topic => {
    const cards = allRecords.filter(r => r.sessionTopic === topic);
    const payoffs = cards.map((r, i) => {
      const takeaway = String(r.card.conversationTakeaway ?? r.card.knowledgeReveal ?? "(missing)");
      const isStructural = r.schemaFailures.length > 0;
      const isCritical   = r.llmEval?.criticalFailure ?? false;
      const flag = isStructural ? " 🔴" : isCritical ? " ⛔" : "";
      return `  ${i + 1}. ${takeaway.slice(0, 120)}${flag}`;
    });

    // Simple near-duplicate check: if any two takeaways share 5+ consecutive words
    const dupeFlags: string[] = [];
    for (let i = 0; i < cards.length; i++) {
      const a = String(cards[i].card.conversationTakeaway ?? "").toLowerCase();
      const wordsA = a.split(/\s+/).filter(w => w.length > 3);
      for (let j = i + 1; j < cards.length; j++) {
        const b = String(cards[j].card.conversationTakeaway ?? "").toLowerCase();
        const overlap = wordsA.filter(w => b.includes(w));
        if (overlap.length >= 5) {
          dupeFlags.push(`  ⚠️ Cards ${i+1} and ${j+1} share substantial language: [${overlap.slice(0,6).join(", ")}]`);
        }
      }
    }

    return `### ${topic.toUpperCase()} — Journey Payoffs
${payoffs.join("\n")}
${dupeFlags.length > 0 ? "\n**Near-duplicates detected:**\n" + dupeFlags.join("\n") : "\n✅ No near-duplicate takeaways detected"}
`;
  }).join("\n");

  // ── NEW R6: factualVerificationNeeded report ────────────────────────────────
  const factualCards = allRecords.filter(r => r.llmEval?.factualVerificationNeeded);
  const factualSection = factualCards.length > 0
    ? `## 🔬 Factual Verification Needed (${factualCards.length} cards)

${factualCards.map(r => {
  const issues = (r.llmEval!.issues ?? []);
  const validityNote = r.llmEval!.scoreEvidence?.logicalValidity ?? "";
  return `### [${r.sessionTopic.toUpperCase()} — Card ${r.cardIndex + 1}] ${r.card.question ?? "(missing)"}
**logicalValidity evidence:** "${validityNote}"
**Issues:**
${issues.length > 0 ? issues.map(i => `  - ${i}`).join("\n") : "  (none listed)"}
`;
}).join("\n---\n")}`
    : `## 🔬 Factual Verification Needed

None flagged.

`;

  const header = `# Wellversed Evaluation Audit — Round 6
**Director v6.6 + Evaluator v5.2**
Generated: ${new Date().toISOString()}

**Topics:** Fishing (regression) · Origami (new) · Volcanoes (new)
**Round 6 changes:** Answer-key exclusivity enforcement; counterexample-before-key gate; evidence-safe historical claims; six-card payoff ladder by different KIND.
**Cards:** ${allRecords.length}  |  **Avg weighted score (code, scored cards only):** ${avgScore}
**Structural failures (unplayable):** ${structuralFailureCount}  |  **Critical failures:** ${criticalCount}  |  **Score discrepancies:** ${discrepancyCount}

**Mechanics used:** ${mechanicBreakdown}
**Verdicts:** ${verdictBreakdown}

---

## Summary

| Topic | # | Question | Mechanic | Score | Q-score | J-score | Verdict |
|-------|---|----------|----------|-------|---------|---------|---------|
${summary}

---

${ambiguitySection}

---

## Journey Payoff Summary (distinct vs repeated learning per session)

${journeyPayoffSummary}

---

${factualSection}

---
`;

  const entries = allRecords.map(renderMarkdownEntry).join("\n");
  await writeFile(mdPath, header + entries, "utf-8");
  console.log(`Markdown report written: ${mdPath}`);
  console.log(`\nSummary: ${allRecords.length} cards, avg ${avgScore}/100, ${structuralFailureCount} structural failures, ${criticalCount} critical failures, ${discrepancyCount} arithmetic discrepancies`);
}

main().catch(console.error);
