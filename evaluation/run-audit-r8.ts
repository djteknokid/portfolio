/**
 * Wellversed Evaluation Audit Harness — Round 8
 *
 * Curiosity Progression Experiment
 * Director v6.6 + Evaluator v5.2 — both FROZEN, not modified.
 *
 * Hypothesis: The existing direction-selection policy (heavier on "deeper")
 * contributes to repetitive learning journeys. A balanced rotation across
 * deeper/connection/surprise will improve knowledge diversity without
 * reducing answer validity.
 *
 * Design:
 *   - Control:    existing policy ["deeper","connection","deeper","surprise","connection"]
 *                 → REUSED from Round 7 baseline (90 cards already generated)
 *   - Experiment: balanced policy ["deeper","connection","surprise","deeper","connection"]
 *                 → 3 topics × 5 runs × 6 cards = 90 new cards
 *   - Same Director v6.6, Evaluator v5.2, generation settings, schema validation
 *   - Same topics: fishing, origami, volcanoes
 *   - Intent pre-interpreted once, shared across all runs
 *
 * Report metrics (per PM brief):
 *   1. Schema pass rate and session completion (hard gate)
 *   2. Evaluator critical failures — raw count AND split by logicalValidity
 *      (lv<=2 = hard failures; lv=3 + criticalFailure=true = evaluator soft-fire)
 *   3. Distinct knowledge payoffs per 6-card journey
 *   4. Longest run of consecutive cards on the same narrow concept
 *   5. Mechanics distribution
 *   6. Best and worst complete journeys (by payoff diversity score)
 *
 * Writes:
 *   evaluation/r8-audit-<timestamp>.json  — experiment group only
 *   evaluation/r8-audit-<timestamp>.md    — comparison report (experiment vs Round 7 control)
 *
 * Note: control data is loaded from the Round 7 JSON file, not regenerated.
 * The four missing condensed-fishing cards from Round 7 are excluded from both groups.
 */

import OpenAI from "openai";
import { mkdir, writeFile, readFile, readdir } from "fs/promises";
import { join } from "path";
import { DIRECTOR_PROMPT } from "../app/api/nuggets/interests/director-prompt";
import { EVALUATOR_PROMPT } from "../app/api/nuggets/interests/evaluator-prompt";
import { INTENT_INTERPRETER_PROMPT } from "../app/api/nuggets/interests/intent-prompt";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Types ────────────────────────────────────────────────────────────────────

type SelectionPolicy = "control" | "balanced";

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
  isMultiCorrectId?: boolean;
};

type PriorCard = {
  question: string;
  knowledgeReveal: string;
  conversationTakeaway: string;
};

type CardRecord = {
  selectionPolicy: SelectionPolicy;
  sessionTopic: string;
  runIndex: number;
  cardIndex: number;
  topicString: string;
  directionChosen: string;        // which type was selected at this transition
  currentFocus: string | null;
  priorQuestions: string[];
  priorCards: PriorCard[];
  priorTopics: string[];
  rawDirectorOutput: string;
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

// ─── Schema validation (identical to r7) ─────────────────────────────────────

function validateSchema(card: Record<string, unknown>): SchemaFailure[] {
  const failures: SchemaFailure[] = [];
  const str = (v: unknown): boolean => typeof v === "string" && v.trim().length > 0;
  const arr = (v: unknown): v is unknown[] => Array.isArray(v);

  for (const f of ["id", "question", "mechanic", "topic", "knowledgeReveal", "conversationTakeaway"]) {
    if (!str(card[f])) failures.push({ field: f, rule: "required nonempty string", found: JSON.stringify(card[f]) });
  }

  const mechanic = card.mechanic as string;

  if (mechanic === "matching") {
    const pairs = card.pairs as Record<string, unknown>[] | undefined;
    if (!arr(pairs) || pairs.length !== 4) {
      failures.push({ field: "pairs", rule: "exactly 4 pair objects", found: `length=${arr(pairs) ? pairs!.length : "missing"}` });
    } else {
      const ids = new Set<string>(); const rights = new Set<string>();
      pairs.forEach((p, i) => {
        if (!str(p.id))    failures.push({ field: `pairs[${i}].id`,    rule: "nonempty string", found: JSON.stringify(p.id) });
        if (!str(p.left))  failures.push({ field: `pairs[${i}].left`,  rule: "nonempty string", found: JSON.stringify(p.left) });
        if (!str(p.right)) failures.push({ field: `pairs[${i}].right`, rule: "nonempty string", found: JSON.stringify(p.right) });
        if (str(p.id)) { if (ids.has(p.id as string)) failures.push({ field: `pairs[${i}].id`, rule: "unique id", found: `duplicate: ${p.id}` }); ids.add(p.id as string); }
        if (str(p.right)) { if (rights.has(p.right as string)) failures.push({ field: `pairs[${i}].right`, rule: "unique right value", found: `duplicate: ${p.right}` }); rights.add(p.right as string); }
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
        if (str(p.id)) { if (ids.has(p.id as string)) failures.push({ field: `pairs[${i}].id`, rule: "unique id", found: `duplicate: ${p.id}` }); ids.add(p.id as string); }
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
        } else { perZone[it.correctGroup as string] = (perZone[it.correctGroup as string] ?? 0) + 1; }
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
      failures.push({ field: "correctIds", rule: "array with exactly 1 option id", found: JSON.stringify(correctIds), isMultiCorrectId: arr(correctIds) && correctIds.length > 1 });
    } else if (arr(opts)) {
      const optIds = new Set((opts as Record<string, unknown>[]).map(o => o.id as string));
      if (!optIds.has(correctIds[0])) failures.push({ field: "correctIds[0]", rule: "id must exist in options", found: `"${correctIds[0]}" not found` });
    }
  } else if (mechanic) {
    failures.push({ field: "mechanic", rule: "known mechanic type", found: `"${mechanic}" is not a recognized mechanic` });
  }
  return failures;
}

function validateNextDirections(nextDirs: unknown): SchemaFailure[] {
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

// ─── Score recalculation ──────────────────────────────────────────────────────

function roundHalfUp(x: number): number { return Math.floor(x + 0.5); }

function recalculate(scores: RawScores, criticalFailure: boolean, structuralFailure: boolean) {
  if (structuralFailure) return { weightedScore: null, questionQualityScore: null, journeyQualityScore: null, verdict: "poor" };

  const { beginnerAccessibility: A, logicalValidity: V, engagementCreativity: E,
          learningValue: L, intentAlignment: I, nextQuestionQuality: N } = scores;

  if (A == null || V == null || E == null || L == null || I == null || N == null)
    return { weightedScore: null, questionQualityScore: null, journeyQualityScore: null, verdict: "insufficient_evidence" };

  const weightedScore        = roundHalfUp((15*A + 20*V + 15*E + 20*L + 15*I + 15*N) / 5);
  const questionQualityScore = roundHalfUp((15*A + 20*V + 15*E + 20*L) / 3.5);
  const journeyQualityScore  = roundHalfUp((I + N) * 10);

  let verdict = criticalFailure ? "poor"
    : weightedScore >= 85 ? "excellent"
    : weightedScore >= 75 ? "good"
    : weightedScore >= 60 ? "needs_improvement"
    : "poor";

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
  if (llm.verdict !== code.verdict) d.push(`verdict: LLM=${llm.verdict} CODE=${code.verdict}`);
  return d;
}

// ─── API calls ────────────────────────────────────────────────────────────────

async function interpretIntent(topic: string): Promise<SessionIntent | null> {
  try {
    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "system", content: INTENT_INTERPRETER_PROMPT }, { role: "user", content: `Topic: "${topic}"` }],
      max_tokens: 400, temperature: 0, response_format: { type: "json_object" },
    });
    return JSON.parse(res.choices[0].message.content ?? "{}");
  } catch { return null; }
}

async function generateCard(
  topic: string, history: string[], completedQuestions: string[],
  recentMechanics: string[], intent: SessionIntent | null, currentFocus: string | null
): Promise<{ raw: string; parsed: Record<string, unknown> }> {
  const historyClause = history.length > 0 ? `\nTopics already explored: ${history.join(", ")}` : "";
  const completedClause = completedQuestions.length > 0
    ? `\nCompleted questions (do not repeat or structurally duplicate):\n${completedQuestions.slice(-20).map(q => `- "${q}"`).join("\n")}` : "";
  const mechanicsClause = recentMechanics.length > 0
    ? `\nRecent mechanics: ${recentMechanics.slice(-3).join(", ")}. Prefer variety.`
    : "\nFirst card — prefer image-matching, matching, grouping, or sequence.";
  const depthClause = history.length === 0
    ? "\nSession depth: FIRST question — beginner level."
    : history.length <= 2 ? `\nSession depth: early (${history.length} in) — introduce one new concept.`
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
    messages: [{ role: "system", content: DIRECTOR_PROMPT }, { role: "user", content: prompt }],
    max_tokens: 2500, temperature: 0.85,
  });

  const raw = (res.choices[0].message.content ?? "{}")
    .replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  return { raw, parsed: JSON.parse(raw) };
}

async function evaluateCard(
  card: Record<string, unknown>, nextDirections: unknown[], topic: string,
  intent: SessionIntent | null, currentFocus: string | null,
  sessionDepth: number, priorCards: PriorCard[]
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
    messages: [{ role: "system", content: EVALUATOR_PROMPT }, { role: "user", content: userPrompt }],
    max_tokens: 1500, temperature: 0, response_format: { type: "json_object" },
  });
  return JSON.parse(res.choices[0].message.content ?? "{}") as EvalResult;
}

// ─── Journey analysis helpers ─────────────────────────────────────────────────

// Count distinct payoff "kinds" in a 6-card run using conversationTakeaway overlap heuristic.
// Returns { distinctPayoffs, longestTunnel } for the run.
function analyzeJourney(cards: CardRecord[]): { distinctPayoffs: number; longestTunnel: number } {
  const takeaways = cards.map(r => String(r.card.conversationTakeaway ?? "").toLowerCase());

  // Build overlap matrix — two cards overlap if they share 5+ content words
  const contentWords = (s: string) => s.split(/\s+/).filter(w => w.length > 3);
  const overlaps = (a: string, b: string) => {
    const wa = contentWords(a);
    const wb = new Set(contentWords(b));
    return wa.filter(w => wb.has(w)).length >= 5;
  };

  // Distinct payoffs: greedy clustering — each takeaway not overlapping any prior cluster anchor
  const anchors: string[] = [];
  for (const t of takeaways) {
    if (!anchors.some(a => overlaps(a, t))) anchors.push(t);
  }
  const distinctPayoffs = anchors.length;

  // Longest tunnel: longest run of consecutive cards that all overlap with each other
  // (i.e., each card overlaps the immediately preceding one)
  let maxTunnel = 1;
  let currentTunnel = 1;
  for (let i = 1; i < takeaways.length; i++) {
    if (overlaps(takeaways[i-1], takeaways[i])) {
      currentTunnel++;
      maxTunnel = Math.max(maxTunnel, currentTunnel);
    } else {
      currentTunnel = 1;
    }
  }

  return { distinctPayoffs, longestTunnel: maxTunnel };
}

// ─── Session runner ────────────────────────────────────────────────────────────

const SESSION_CONFIGS: {
  seed: string;
  startPill: string | null;
  controlDirections: readonly ("deeper"|"connection"|"surprise")[];
  balancedDirections: readonly ("deeper"|"connection"|"surprise")[];
}[] = [
  {
    seed: "fishing",
    startPill: "Techniques",
    controlDirections:  ["deeper","connection","deeper","surprise","connection"],
    balancedDirections: ["deeper","connection","surprise","deeper","connection"],
  },
  {
    seed: "origami",
    startPill: null,
    controlDirections:  ["deeper","connection","deeper","surprise","connection"],
    balancedDirections: ["deeper","connection","surprise","deeper","connection"],
  },
  {
    seed: "volcanoes",
    startPill: null,
    controlDirections:  ["deeper","connection","deeper","surprise","connection"],
    balancedDirections: ["deeper","connection","surprise","deeper","connection"],
  },
];

async function runSession(
  cfg: typeof SESSION_CONFIGS[0],
  runIndex: number,
  policy: SelectionPolicy,
  intent: SessionIntent | null
): Promise<CardRecord[]> {
  const directions = policy === "control" ? cfg.controlDirections : cfg.balancedDirections;
  const startPill = cfg.startPill ?? cfg.seed;
  let topic = `${cfg.seed} — ${startPill}`;

  const history: string[] = [];
  const completed: string[] = [];
  const priorCards: PriorCard[] = [];
  const mechanics: string[] = [];
  let currentFocus: string | null = null;
  const records: CardRecord[] = [];
  let directionChosen = "start";

  for (let i = 0; i < 6; i++) {
    let rawStr = "";
    let data: Record<string, unknown>;
    try {
      const result = await generateCard(topic, history, completed, mechanics, intent, currentFocus);
      rawStr = result.raw;
      data = result.parsed;
    } catch (e) {
      console.log(`    [generation failed] ${e}`);
      break;
    }

    const card = data.card as Record<string, unknown>;
    const nextDirs = data.nextDirections as CardRecord["nextDirections"];
    if (!card) { console.log("    [no card returned]"); break; }

    const schemaFailures = [...validateSchema(card), ...validateNextDirections(nextDirs)];
    if (schemaFailures.length > 0) {
      const multiNote = schemaFailures.some(f => f.isMultiCorrectId) ? " [MULTI-CID]" : "";
      console.log(`    🔴 SCHEMA(${schemaFailures.length})${multiNote}: ${schemaFailures.map(f => f.field).join(", ")}`);
    }

    let llmEval: EvalResult | null = null;
    let codeScores: ReturnType<typeof recalculate>;
    let discrepancies: string[] = [];

    if (schemaFailures.length === 0) {
      llmEval = await evaluateCard(card, nextDirs, topic, intent, currentFocus, i, priorCards);
      codeScores = recalculate(llmEval.scores, llmEval.criticalFailure, false);
      discrepancies = findDiscrepancies(llmEval, codeScores);
    } else {
      codeScores = recalculate({ beginnerAccessibility: null, logicalValidity: null, engagementCreativity: null, learningValue: null, intentAlignment: null, nextQuestionQuality: null }, false, true);
    }

    records.push({
      selectionPolicy: policy,
      sessionTopic: cfg.seed,
      runIndex,
      cardIndex: i,
      topicString: topic,
      directionChosen,
      currentFocus,
      priorQuestions: [...completed],
      priorCards: [...priorCards],
      priorTopics: [...history],
      rawDirectorOutput: rawStr,
      card,
      nextDirections: nextDirs ?? [],
      schemaFailures,
      llmEval,
      codeScores,
      discrepancies,
    });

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

    const pickType = i < directions.length ? directions[i] : "deeper";
    const chosen = nextDirs?.find(d => d.type === pickType) ?? nextDirs?.[0];
    if (!chosen) break;

    directionChosen = chosen.type;
    currentFocus = topic;
    topic = `${cfg.seed} — ${chosen.topic}`;

    await new Promise(r => setTimeout(r, 800));
  }

  return records;
}

// ─── Load Round 7 control data ────────────────────────────────────────────────

async function loadR7Control(): Promise<CardRecord[]> {
  const evalDir = join(process.cwd(), "evaluation");
  // Find the most recent r7 JSON
  const entries = await readdir(evalDir);
  let files: string[] = entries
    .filter(e => e.startsWith("r7-audit-") && e.endsWith(".json"))
    .map(e => join(evalDir, e));
  files.sort();
  if (files.length === 0) throw new Error("No r7-audit-*.json found in evaluation/. Run Round 7 first.");
  const latest = files[files.length - 1];
  console.log(`Loading Round 7 control data from: ${latest}`);
  const raw = await readFile(latest, "utf-8");
  const all = JSON.parse(raw) as CardRecord[];
  // Round 7 baseline = promptVariant "baseline"
  const baseline = all.filter((r: any) => r.promptVariant === "baseline");
  // Re-tag as selectionPolicy "control" for consistent comparison
  return baseline.map((r: any) => ({ ...r, selectionPolicy: "control" as SelectionPolicy, directionChosen: r.directionChosen ?? "?" }));
}

// ─── Reporting helpers ────────────────────────────────────────────────────────

function criticalFailureClass(r: CardRecord): "hard" | "soft" | "none" {
  if (!r.llmEval?.criticalFailure) return "none";
  const lv = r.llmEval.scores.logicalValidity;
  return (lv !== null && lv <= 2) ? "hard" : "soft";
}

function statsForPolicy(records: CardRecord[], topic?: string) {
  let recs = records;
  if (topic) recs = recs.filter(r => r.sessionTopic === topic);

  const total         = recs.length;
  const schemaPass    = recs.filter(r => r.schemaFailures.length === 0).length;
  const critHard      = recs.filter(r => criticalFailureClass(r) === "hard").length;
  const critSoft      = recs.filter(r => criticalFailureClass(r) === "soft").length;
  const factualFlag   = recs.filter(r => r.llmEval?.factualVerificationNeeded).length;

  // Editorially usable: schema valid + no hard critical failure
  const editUsable    = recs.filter(r => r.schemaFailures.length === 0 && criticalFailureClass(r) !== "hard").length;

  const scored        = recs.filter(r => r.codeScores.weightedScore !== null);
  const avgScore      = scored.length > 0
    ? Math.round(scored.reduce((s, r) => s + r.codeScores.weightedScore!, 0) / scored.length) : null;

  const mechanics: Record<string, number> = {};
  for (const r of recs) {
    const m = String(r.card.mechanic ?? "unknown");
    mechanics[m] = (mechanics[m] ?? 0) + 1;
  }
  const mechanicsStr = Object.entries(mechanics).sort(([,a],[,b]) => b-a)
    .map(([m, n]) => `${m}: ${n}`).join(" | ");

  // Journey stats: group by topic+run, analyze each
  const journeyGroups: Record<string, CardRecord[]> = {};
  for (const r of recs) {
    const key = `${r.sessionTopic}-${r.runIndex}`;
    if (!journeyGroups[key]) journeyGroups[key] = [];
    journeyGroups[key].push(r);
  }
  const journeyStats = Object.entries(journeyGroups).map(([key, cards]) => {
    const sorted = cards.sort((a, b) => a.cardIndex - b.cardIndex);
    return { key, ...analyzeJourney(sorted), topic: sorted[0].sessionTopic };
  });

  const avgDistinct    = journeyStats.length > 0
    ? (journeyStats.reduce((s, j) => s + j.distinctPayoffs, 0) / journeyStats.length).toFixed(1) : "—";
  const avgTunnel      = journeyStats.length > 0
    ? (journeyStats.reduce((s, j) => s + j.longestTunnel, 0) / journeyStats.length).toFixed(1) : "—";
  const worstTunnel    = journeyStats.length > 0
    ? Math.max(...journeyStats.map(j => j.longestTunnel)) : 0;

  return { total, schemaPass, critHard, critSoft, factualFlag, editUsable, avgScore,
           mechanicsStr, avgDistinct, avgTunnel, worstTunnel, journeyStats };
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const RUNS_PER_TOPIC = 5;

  // Load Round 7 control
  const controlRecords = await loadR7Control();
  console.log(`Loaded ${controlRecords.length} control records from Round 7 baseline.`);

  // Pre-interpret intent once per topic
  console.log("\nInterpreting session intents...");
  const intentCache: Record<string, SessionIntent | null> = {};
  for (const cfg of SESSION_CONFIGS) {
    intentCache[cfg.seed] = await interpretIntent(cfg.seed);
    console.log(`  ${cfg.seed}: ${intentCache[cfg.seed]?.learningOrientation} — ${intentCache[cfg.seed]?.desiredOutcome?.slice(0, 60)}`);
  }

  // Run experimental (balanced) group
  const experimentRecords: CardRecord[] = [];
  console.log(`\n${"=".repeat(70)}\nPOLICY: BALANCED (experimental)\n${"=".repeat(70)}`);

  for (const cfg of SESSION_CONFIGS) {
    console.log(`\n  TOPIC: ${cfg.seed.toUpperCase()}`);
    for (let run = 0; run < RUNS_PER_TOPIC; run++) {
      console.log(`\n    Run ${run + 1}/${RUNS_PER_TOPIC}`);
      const records = await runSession(cfg, run, "balanced", intentCache[cfg.seed]);
      experimentRecords.push(...records);
      const passes = records.filter(r => r.schemaFailures.length === 0).length;
      console.log(`    Run ${run + 1} complete: ${passes}/${records.length} schema pass`);
    }
  }

  const allRecords: CardRecord[] = [...controlRecords, ...experimentRecords];

  const evalDir = join(process.cwd(), "evaluation");
  await mkdir(evalDir, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-").substring(0, 19);

  // Save experiment-group JSON only (control is preserved in r7 file)
  const jsonPath = join(evalDir, `r8-audit-${ts}.json`);
  await writeFile(jsonPath, JSON.stringify(experimentRecords, null, 2), "utf-8");
  console.log(`\nJSON (experiment group) written: ${jsonPath}`);

  // ─── Markdown report ─────────────────────────────────────────────────────────

  const mdPath = join(evalDir, `r8-audit-${ts}.md`);
  const topics = ["fishing", "origami", "volcanoes"];

  const ctrlAll  = statsForPolicy(controlRecords);
  const expAll   = statsForPolicy(experimentRecords);

  // Overall comparison
  const overallTable = `| Metric | Control (R7 baseline) | Balanced (R8 experiment) |
|--------|----------------------|--------------------------|
| Cards generated | ${ctrlAll.total} | ${expAll.total} |
| Schema pass | ${ctrlAll.schemaPass}/${ctrlAll.total} (${Math.round(100*ctrlAll.schemaPass/ctrlAll.total)}%) | ${expAll.schemaPass}/${expAll.total} (${Math.round(100*expAll.schemaPass/expAll.total)}%) |
| **Editorially usable** (schema + no hard crit) | **${ctrlAll.editUsable}/${ctrlAll.total} (${Math.round(100*ctrlAll.editUsable/ctrlAll.total)}%)** | **${expAll.editUsable}/${expAll.total} (${Math.round(100*expAll.editUsable/expAll.total)}%)** |
| Hard critical failures (lv≤2) | ${ctrlAll.critHard} | ${expAll.critHard} |
| Soft evaluator fires (lv=3, crit=true) | ${ctrlAll.critSoft} | ${expAll.critSoft} |
| Factual verification flags | ${ctrlAll.factualFlag} | ${expAll.factualFlag} |
| Avg weighted score | ${ctrlAll.avgScore ?? "—"} | ${expAll.avgScore ?? "—"} |
| **Avg distinct payoffs / journey** | **${ctrlAll.avgDistinct}/6** | **${expAll.avgDistinct}/6** |
| **Avg longest tunnel** | **${ctrlAll.avgTunnel} cards** | **${expAll.avgTunnel} cards** |
| Worst tunnel (single run) | ${ctrlAll.worstTunnel} consecutive | ${expAll.worstTunnel} consecutive |
| Mechanics | ${ctrlAll.mechanicsStr} | ${expAll.mechanicsStr} |`;

  // Per-topic comparison
  const perTopicTable = topics.map(t => {
    const c = statsForPolicy(controlRecords, t);
    const e = statsForPolicy(experimentRecords, t);
    return `| ${t} | ${c.editUsable}/${c.total} | ${c.critHard}/${c.critSoft} | ${c.avgDistinct}/6 | ${c.avgTunnel} | ${e.editUsable}/${e.total} | ${e.critHard}/${e.critSoft} | ${e.avgDistinct}/6 | ${e.avgTunnel} |`;
  }).join("\n");

  // Journey detail tables
  const journeyDetail = (records: CardRecord[], label: string) => {
    const groups: Record<string, CardRecord[]> = {};
    for (const r of records) {
      const key = `${r.sessionTopic}-run${r.runIndex + 1}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    }
    const rows = Object.entries(groups).map(([key, cards]) => {
      const sorted = cards.sort((a, b) => a.cardIndex - b.cardIndex);
      const { distinctPayoffs, longestTunnel } = analyzeJourney(sorted);
      const dirSeq = sorted.map(r => r.directionChosen[0].toUpperCase()).join("→");
      const mechanicsSeq = sorted.map(r => String(r.card.mechanic ?? "?").replace("multiple-choice","MC").replace("image-matching","IM").replace("matching","M").replace("grouping","G").replace("sequence","S")).join("→");
      const editUsable = sorted.filter(r => r.schemaFailures.length === 0 && criticalFailureClass(r) !== "hard").length;
      return `| ${key} | ${dirSeq} | ${mechanicsSeq} | ${distinctPayoffs}/6 | ${longestTunnel} | ${editUsable}/${sorted.length} |`;
    });
    return `### ${label}\n| Run | Directions | Mechanics | Distinct payoffs | Longest tunnel | Usable cards |\n|-----|------------|-----------|-----------------|----------------|---------------|\n${rows.join("\n")}`;
  };

  // Best and worst journeys by distinctPayoffs
  function pickExtremes(records: CardRecord[], policy: SelectionPolicy) {
    const groups: Record<string, CardRecord[]> = {};
    for (const r of records) {
      const key = `${r.sessionTopic}-run${r.runIndex + 1}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    }
    const analyzed = Object.entries(groups).map(([key, cards]) => {
      const sorted = cards.sort((a, b) => a.cardIndex - b.cardIndex);
      return { key, ...analyzeJourney(sorted), cards: sorted };
    }).sort((a, b) => b.distinctPayoffs - a.distinctPayoffs || a.longestTunnel - b.longestTunnel);
    return { best: analyzed[0], worst: analyzed[analyzed.length - 1] };
  }

  function renderJourney(j: { key: string; distinctPayoffs: number; longestTunnel: number; cards: CardRecord[] }) {
    return `**${j.key}** — distinct payoffs: ${j.distinctPayoffs}/6, longest tunnel: ${j.longestTunnel}\n` +
      j.cards.map((r, i) =>
        `  ${i+1}. [${String(r.card.mechanic ?? "?").toUpperCase()}] ${String(r.card.question ?? "").slice(0,70)}\n` +
        `     Takeaway: ${String(r.card.conversationTakeaway ?? "").slice(0, 100)}\n` +
        `     Direction chosen: ${r.directionChosen}\n` +
        (criticalFailureClass(r) !== "none" ? `     ⚠ ${criticalFailureClass(r).toUpperCase()} CRITICAL: ${(r.llmEval?.criticalFailureReasons ?? []).join("; ").slice(0,100)}\n` : "")
      ).join("\n");
  }

  const ctrlExtremes = pickExtremes(controlRecords, "control");
  const expExtremes  = pickExtremes(experimentRecords, "balanced");

  const extremesSection = `## Best and Worst Complete Journeys

### Control — Best
${renderJourney(ctrlExtremes.best)}

### Control — Worst
${renderJourney(ctrlExtremes.worst)}

### Balanced — Best
${renderJourney(expExtremes.best)}

### Balanced — Worst
${renderJourney(expExtremes.worst)}`;

  // Round 7 reconciliation note
  const r7Note = `## Round 7 Reconciliation (PM request)

**JSON parse failure vs pairs schema failure:**
The Round 7 console log reported a JSON parse failure for condensed/fishing/run3 (cards 3–6 aborted).
The JSON also records a \`pairs=length=missing\` schema failure for condensed/volcanoes/run3/card1 (mechanic=matching, no pairs array).
These are two separate events:
1. Fishing run 3 (condensed): JSON.parse error at card 3 — SyntaxError from trailing comma in model output. Session aborted; cards 3–6 were never generated. This is a **generation failure**, not a schema failure. The 4 missing observations are excluded from both denominators.
2. Volcanoes run 3 (condensed) card 1: The model returned a matching card but omitted the pairs array entirely. This is a **schema failure** (structure present but payload missing), not a parse error.
These are distinct failure modes. The summary correctly reported "1 JSON parse failure" as a session event and "3 schema failures" as card-level events (2 multi-correctId + 1 missing pairs). They do not overlap.

**Condensed fishing denominator:** 26 cards (not 30) — 5 runs × 6 cards minus 4 ungenerated cards from run 3.`;

  const header = `# Wellversed Evaluation Audit — Round 8
**Curiosity Progression Experiment: Control vs Balanced Selection Policy**
**Director v6.6 + Evaluator v5.2 — FROZEN (no prompt changes)**
Generated: ${new Date().toISOString()}

Control data source: Round 7 baseline (r7-audit-2026-10-12T19-28-26.json)
Experiment: balanced direction policy — deeper→connection→surprise→deeper→connection

---

${r7Note}

---

## Primary Result: Curiosity Progression

${overallTable}

---

## Per-Topic Comparison

| Topic | Control usable | Control crit (H/S) | Control distinct | Control tunnel | Balanced usable | Balanced crit (H/S) | Balanced distinct | Balanced tunnel |
|-------|----------------|--------------------|-----------------|----------------|-----------------|---------------------|------------------|-----------------|
${perTopicTable}

H = hard critical (lv≤2, genuine content failure)
S = soft evaluator fire (lv=3 + criticalFailure=true, evaluator inconsistency)

---

## Journey Detail

${journeyDetail(controlRecords, "Control — direction sequence: deeper→connection→deeper→surprise→connection")}

${journeyDetail(experimentRecords, "Balanced — direction sequence: deeper→connection→surprise→deeper→connection")}

---

${extremesSection}

---

## Hypothesis Assessment

Primary question: does the balanced rotation improve distinct payoffs per journey without worsening answer validity (hard critical failures)?

Findings:
- Control: avg ${ctrlAll.avgDistinct} distinct payoffs/journey, longest tunnel avg ${ctrlAll.avgTunnel}, ${ctrlAll.critHard} hard critical failures
- Balanced: avg ${expAll.avgDistinct} distinct payoffs/journey, longest tunnel avg ${expAll.avgTunnel}, ${expAll.critHard} hard critical failures

${expAll.avgDistinct > ctrlAll.avgDistinct
  ? `Balanced produced more distinct payoffs on average. Hard critical failures ${expAll.critHard <= ctrlAll.critHard ? "did not worsen" : "worsened — examine before concluding"}. Hypothesis supported with caveats.`
  : expAll.avgDistinct === ctrlAll.avgDistinct
  ? "No difference in distinct payoffs. Direction selection policy alone does not explain topic tunneling. The Director prompt is generating similar next-directions regardless of which type is selected."
  : "Balanced produced fewer distinct payoffs. Direction selection policy alone does not explain tunneling; the Director is generating within-topic options across all three direction types."}

Note: the first card in every run starts from the same seed topic, creating structural similarity on card 1 across all runs. Diversity metrics are most meaningful for cards 2–6.

---

## Human Review Sample

The following runs are recommended for blind human review (best + worst from each policy):
- Control best: ${ctrlExtremes.best.key}
- Control worst: ${ctrlExtremes.worst.key}
- Balanced best: ${expExtremes.best.key}
- Balanced worst: ${expExtremes.worst.key}

Reviewers should assess: coherence, novelty across 6 cards, and whether they would continue the journey.
Blind to policy. Report format: 1–5 on each dimension + free-text on the moment they would have stopped.

---
`;

  await writeFile(mdPath, header, "utf-8");
  console.log(`Markdown report written: ${mdPath}`);

  // Console summary
  console.log(`\n${"=".repeat(70)}\nROUND 8 SUMMARY\n${"=".repeat(70)}`);
  console.log(`CONTROL  (R7 baseline): usable ${ctrlAll.editUsable}/${ctrlAll.total} | hard-crit ${ctrlAll.critHard} | distinct ${ctrlAll.avgDistinct}/6 | tunnel ${ctrlAll.avgTunnel}`);
  console.log(`BALANCED (R8 exp):      usable ${expAll.editUsable}/${expAll.total} | hard-crit ${expAll.critHard} | distinct ${expAll.avgDistinct}/6 | tunnel ${expAll.avgTunnel}`);
  for (const t of topics) {
    const c = statsForPolicy(controlRecords, t);
    const e = statsForPolicy(experimentRecords, t);
    console.log(`  ${t.padEnd(10)}: ctrl distinct=${c.avgDistinct} tunnel=${c.avgTunnel} | bal distinct=${e.avgDistinct} tunnel=${e.avgTunnel}`);
  }
}

main().catch(console.error);
