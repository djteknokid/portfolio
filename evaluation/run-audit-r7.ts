/**
 * Wellversed Evaluation Audit Harness — Round 7
 *
 * Controlled reliability experiment: Director v6.6 (baseline) vs v6.6-condensed (candidate).
 * Evaluator v5.2 frozen — unchanged from Round 6.
 *
 * Design:
 *   - 3 topics × 5 runs × 6 cards × 2 prompt versions = 180 total cards
 *   - Same topics as Round 6: fishing (regression), origami, volcanoes
 *   - Same simulated selection policy for both versions (deterministic direction picks)
 *   - Raw Director JSON validated before any normalization or evaluation
 *   - multi-correctId failures tracked separately (hypothesis: model returns 2 ids
 *     when it believes multiple answers are defensible)
 *
 * Primary metric: schema pass rate per prompt version
 * Secondary: ambiguous keys (multi-correctId), critical failures, mechanics distribution,
 *            repeated payoffs — tracked but not used to declare a winner
 *
 * Writes:
 *   evaluation/r7-audit-<timestamp>.json   — full machine-readable audit
 *   evaluation/r7-audit-<timestamp>.md     — human-readable report
 */

import OpenAI from "openai";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { DIRECTOR_PROMPT } from "../app/api/nuggets/interests/director-prompt";
import { EVALUATOR_PROMPT } from "../app/api/nuggets/interests/evaluator-prompt";
import { INTENT_INTERPRETER_PROMPT } from "../app/api/nuggets/interests/intent-prompt";
import { DIRECTOR_PROMPT_CONDENSED } from "../app/api/nuggets/interests/versions/v6.6-condensed-candidate";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Types ────────────────────────────────────────────────────────────────────

type PromptVariant = "baseline" | "condensed";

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
  isMultiCorrectId?: boolean; // Round 7: distinguish hypothesis case
};

type PriorCard = {
  question: string;
  knowledgeReveal: string;
  conversationTakeaway: string;
};

type CardRecord = {
  promptVariant: PromptVariant;
  sessionTopic: string;
  runIndex: number;        // 0–4
  cardIndex: number;       // 0–5
  topicString: string;
  currentFocus: string | null;
  priorQuestions: string[];
  priorCards: PriorCard[];
  priorTopics: string[];
  rawDirectorOutput: string; // preserved before any parse/normalize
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

// ─── Schema validation ────────────────────────────────────────────────────────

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
      // Round 7: flag multi-correctId as its own failure type
      const isMulti = arr(correctIds) && correctIds.length > 1;
      failures.push({
        field: "correctIds",
        rule: "array with exactly 1 option id",
        found: JSON.stringify(correctIds),
        isMultiCorrectId: isMulti,
      });
    } else if (arr(opts)) {
      const optIds = new Set((opts as Record<string, unknown>[]).map(o => o.id as string));
      if (!optIds.has(correctIds[0])) {
        failures.push({ field: "correctIds[0]", rule: "id must exist in options", found: `"${correctIds[0]}" not found` });
      }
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
  currentFocus: string | null,
  directorPrompt: string
): Promise<{ raw: string; parsed: Record<string, unknown> }> {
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
      { role: "system", content: directorPrompt },
      { role: "user", content: prompt },
    ],
    max_tokens: 2500,
    temperature: 0.85,
  });

  const raw = res.choices[0].message.content ?? "{}";
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  return { raw: cleaned, parsed: JSON.parse(cleaned) };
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

// ─── Session runner ────────────────────────────────────────────────────────────

const SESSION_CONFIGS: {
  seed: string;
  startPill: string | null;
  directions: readonly ("deeper"|"connection"|"surprise")[];
}[] = [
  {
    seed: "fishing",
    startPill: "Techniques",
    directions: ["deeper","connection","deeper","surprise","connection"],
  },
  {
    seed: "origami",
    startPill: null,
    directions: ["deeper","connection","deeper","surprise","connection"],
  },
  {
    seed: "volcanoes",
    startPill: null,
    directions: ["deeper","connection","deeper","surprise","connection"],
  },
];

async function runSession(
  cfg: typeof SESSION_CONFIGS[0],
  runIndex: number,
  variant: PromptVariant,
  directorPrompt: string,
  intent: SessionIntent | null
): Promise<CardRecord[]> {
  const startPill = cfg.startPill ?? cfg.seed;
  let topic = `${cfg.seed} — ${startPill}`;

  const history: string[] = [];
  const completed: string[] = [];
  const priorCards: PriorCard[] = [];
  const mechanics: string[] = [];
  let currentFocus: string | null = null;
  const records: CardRecord[] = [];

  for (let i = 0; i < 6; i++) {
    let rawStr = "";
    let data: Record<string, unknown>;
    try {
      const result = await generateCard(topic, history, completed, mechanics, intent, currentFocus, directorPrompt);
      rawStr = result.raw;
      data = result.parsed;
    } catch (e) {
      console.log(`    [generation failed] ${e}`);
      break;
    }

    const card = data.card as Record<string, unknown>;
    const nextDirs = data.nextDirections as CardRecord["nextDirections"];

    if (!card) { console.log("    [no card returned]"); break; }

    const schemaFailures = [
      ...validateSchema(card),
      ...validateNextDirections(nextDirs),
    ];

    const multiCorrectIdCount = schemaFailures.filter(f => f.isMultiCorrectId).length;
    if (schemaFailures.length > 0) {
      const multiNote = multiCorrectIdCount > 0 ? ` (${multiCorrectIdCount} multi-correctId)` : "";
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
      promptVariant: variant,
      sessionTopic: cfg.seed,
      runIndex,
      cardIndex: i,
      topicString: topic,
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

    const pickType = i < cfg.directions.length ? cfg.directions[i] : "deeper";
    const chosen = nextDirs?.find(d => d.type === pickType) ?? nextDirs?.[0];
    if (!chosen) break;

    currentFocus = topic;
    topic = `${cfg.seed} — ${chosen.topic}`;

    await new Promise(r => setTimeout(r, 800));
  }

  return records;
}


// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const RUNS_PER_TOPIC = 5;

  const variants: { name: PromptVariant; prompt: string }[] = [
    { name: "baseline",  prompt: DIRECTOR_PROMPT },
    { name: "condensed", prompt: DIRECTOR_PROMPT_CONDENSED },
  ];

  const allRecords: CardRecord[] = [];

  // Pre-interpret intent once per topic (shared across runs and variants for consistency)
  console.log("Interpreting session intents...");
  const intentCache: Record<string, SessionIntent | null> = {};
  for (const cfg of SESSION_CONFIGS) {
    intentCache[cfg.seed] = await interpretIntent(cfg.seed);
    console.log(`  ${cfg.seed}: ${intentCache[cfg.seed]?.learningOrientation} — ${intentCache[cfg.seed]?.desiredOutcome?.slice(0, 60)}`);
  }

  for (const variant of variants) {
    console.log(`\n${"=".repeat(70)}\nVARIANT: ${variant.name.toUpperCase()}\n${"=".repeat(70)}`);

    for (const cfg of SESSION_CONFIGS) {
      console.log(`\n  TOPIC: ${cfg.seed.toUpperCase()}`);

      for (let run = 0; run < RUNS_PER_TOPIC; run++) {
        console.log(`\n    Run ${run + 1}/${RUNS_PER_TOPIC}`);
        const records = await runSession(cfg, run, variant.name, variant.prompt, intentCache[cfg.seed]);
        allRecords.push(...records);

        const passes = records.filter(r => r.schemaFailures.length === 0).length;
        console.log(`    Run ${run + 1} complete: ${passes}/${records.length} schema pass`);
      }
    }
  }

  const evalDir = join(process.cwd(), "evaluation");
  await mkdir(evalDir, { recursive: true });

  const ts = new Date().toISOString().replace(/[:.]/g, "-").substring(0, 19);

  const jsonPath = join(evalDir, `r7-audit-${ts}.json`);
  await writeFile(jsonPath, JSON.stringify(allRecords, null, 2), "utf-8");
  console.log(`\nJSON audit written: ${jsonPath}`);

  // ─── Report ──────────────────────────────────────────────────────────────────

  const mdPath = join(evalDir, `r7-audit-${ts}.md`);

  function statsForVariant(variant: PromptVariant, topic?: string) {
    let recs = allRecords.filter(r => r.promptVariant === variant);
    if (topic) recs = recs.filter(r => r.sessionTopic === topic);
    const total = recs.length;
    const schemaPass = recs.filter(r => r.schemaFailures.length === 0).length;
    const schemaFail = total - schemaPass;
    const multiCorrectId = recs.filter(r => r.schemaFailures.some(f => f.isMultiCorrectId)).length;
    const criticalFail = recs.filter(r => r.llmEval?.criticalFailure).length;
    const factualFlag = recs.filter(r => r.llmEval?.factualVerificationNeeded).length;
    const scored = recs.filter(r => r.codeScores.weightedScore !== null);
    const avgScore = scored.length > 0
      ? Math.round(scored.reduce((s, r) => s + r.codeScores.weightedScore!, 0) / scored.length) : null;

    const mechanics: Record<string, number> = {};
    for (const r of recs) {
      const m = String(r.card.mechanic ?? "unknown");
      mechanics[m] = (mechanics[m] ?? 0) + 1;
    }
    const mechanicsStr = Object.entries(mechanics).sort(([,a],[,b]) => b-a)
      .map(([m, n]) => `${m}: ${n}`).join(" | ");

    const verdicts: Record<string, number> = {};
    for (const r of recs) {
      const v = r.codeScores.verdict;
      verdicts[v] = (verdicts[v] ?? 0) + 1;
    }
    const verdictsStr = Object.entries(verdicts).sort(([,a],[,b]) => b-a)
      .map(([v, n]) => `${v}: ${n}`).join(" | ");

    return { total, schemaPass, schemaFail, multiCorrectId, criticalFail, factualFlag,
             avgScore, mechanicsStr, verdictsStr };
  }

  const topics = [...new Set(allRecords.map(r => r.sessionTopic))];

  // Overall comparison table
  const comparisonRows = topics.map(t => {
    const b = statsForVariant("baseline", t);
    const c = statsForVariant("condensed", t);
    return `| ${t} | ${b.schemaPass}/${b.total} (${Math.round(100*b.schemaPass/b.total)}%) | ${b.multiCorrectId} | ${b.criticalFail} | ${b.avgScore ?? "—"} | ${c.schemaPass}/${c.total} (${Math.round(100*c.schemaPass/c.total)}%) | ${c.multiCorrectId} | ${c.criticalFail} | ${c.avgScore ?? "—"} |`;
  }).join("\n");

  const bAll = statsForVariant("baseline");
  const cAll = statsForVariant("condensed");
  const totalRow = `| **ALL** | **${bAll.schemaPass}/${bAll.total} (${Math.round(100*bAll.schemaPass/bAll.total)}%)** | **${bAll.multiCorrectId}** | **${bAll.criticalFail}** | **${bAll.avgScore ?? "—"}** | **${cAll.schemaPass}/${cAll.total} (${Math.round(100*cAll.schemaPass/cAll.total)}%)** | **${cAll.multiCorrectId}** | **${cAll.criticalFail}** | **${cAll.avgScore ?? "—"}** |`;

  // Per-run schema pass breakdown
  const runBreakdown = variants.map(v => {
    const lines = topics.map(t => {
      const runLines = Array.from({ length: 5 }, (_, run) => {
        const recs = allRecords.filter(r => r.promptVariant === v.name && r.sessionTopic === t && r.runIndex === run);
        const pass = recs.filter(r => r.schemaFailures.length === 0).length;
        const multi = recs.filter(r => r.schemaFailures.some(f => f.isMultiCorrectId)).length;
        const flag = multi > 0 ? `†` : "";
        return `${pass}/${recs.length}${flag}`;
      });
      return `| ${t} | ${runLines.join(" | ")} |`;
    }).join("\n");
    return `### ${v.name.toUpperCase()} — per-run schema pass († = multi-correctId failure)\n| Topic | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 |\n|-------|-------|-------|-------|-------|-------|\n${lines}`;
  }).join("\n\n");

  // Schema failure examples
  const failureExamples = variants.map(v => {
    const failed = allRecords.filter(r => r.promptVariant === v.name && r.schemaFailures.length > 0);
    if (failed.length === 0) return `### ${v.name.toUpperCase()} — No schema failures`;
    return `### ${v.name.toUpperCase()} — Schema failure examples (${failed.length} cards)\n` +
      failed.slice(0, 10).map(r => {
        const multiNote = r.schemaFailures.some(f => f.isMultiCorrectId) ? " **[MULTI-CORRECTID]**" : "";
        return `- [Run ${r.runIndex+1}, ${r.sessionTopic}, card ${r.cardIndex+1}]${multiNote} \`${r.card.question?.toString().slice(0,60)}\`\n  Failures: ${r.schemaFailures.map(f => `${f.field} (${f.found})`).join("; ")}`;
      }).join("\n");
  }).join("\n\n");

  // Mechanics breakdown per variant
  const mechanicsSection = variants.map(v => {
    const s = statsForVariant(v.name);
    return `**${v.name}:** ${s.mechanicsStr}`;
  }).join("\n");

  const header = `# Wellversed Evaluation Audit — Round 7
**Controlled reliability experiment: Director v6.6 (baseline) vs v6.6-condensed (candidate)**
**Evaluator v5.2 — frozen**
Generated: ${new Date().toISOString()}

**Topics:** Fishing (regression) · Origami · Volcanoes
**Design:** 3 topics × 5 runs × 6 cards × 2 variants = 180 total cards
**Primary metric:** Schema pass rate (deterministic validation of raw Director output)
**Secondary:** Multi-correctId failures, critical failures, factual flags, mechanics distribution

---

## Primary Result: Schema Pass Rate

| Topic | Baseline pass | Baseline multi† | Baseline crit | Baseline avg | Condensed pass | Condensed multi† | Condensed crit | Condensed avg |
|-------|--------------|-----------------|---------------|-------------|----------------|------------------|----------------|---------------|
${comparisonRows}
${totalRow}

† multi-correctId: model returned two ids in correctIds (Round 6 hypothesis case)

---

## Per-Run Schema Pass Breakdown

${runBreakdown}

---

## Schema Failure Examples

${failureExamples}

---

## Mechanics Distribution

${mechanicsSection}

---

## Verdict Distribution

${variants.map(v => `**${v.name}:** ${statsForVariant(v.name).verdictsStr}`).join("\n")}

---

## Interpretation Notes

- A difference in schema pass rate should be assessed across all 90 cards per variant, not individual runs.
- Multi-correctId failures are tracked separately to test the hypothesis that the model returns two ids when it perceives two defensible answers.
- Average score is a secondary diagnostic only. The evaluator and scoring weights are unchanged; do not use score change to declare a winner.
- Do not declare the condensed version better unless schema pass rate is meaningfully higher AND there is no material worsening in critical failure rate.

---
`;

  // Per-card detail section (full records for both variants)
  const cardDetails = allRecords.map(r => {
    const code = r.codeScores;
    const isStructural = r.schemaFailures.length > 0;
    const isMultiCI = r.schemaFailures.some(f => f.isMultiCorrectId);
    const badge = isMultiCI ? "🔴 MULTI-CORRECTID"
      : isStructural ? "🔴 SCHEMA FAIL"
      : r.llmEval?.criticalFailure ? "⛔ CRITICAL"
      : `✅ ${code.verdict.toUpperCase()}`;

    return `### [${r.promptVariant.toUpperCase()} | ${r.sessionTopic} | Run ${r.runIndex+1} | Card ${r.cardIndex+1}] ${r.card.question ?? "(missing)"}
**Status:** ${badge}  |  **Score:** ${code.weightedScore ?? "—"}  |  **Mechanic:** ${r.card.mechanic ?? "?"}
${r.schemaFailures.length > 0 ? `**Schema failures:** ${r.schemaFailures.map(f => `${f.field}=${f.found}`).join("; ")}\n` : ""}${r.discrepancies.length > 0 ? `**Discrepancies:** ${r.discrepancies.join(" | ")}\n` : ""}${r.llmEval?.factualVerificationNeeded ? "**⚠ Factual verification needed**\n" : ""}`;
  }).join("\n");

  await writeFile(mdPath, header + "\n## Card Detail\n\n" + cardDetails, "utf-8");
  console.log(`Markdown report written: ${mdPath}`);

  // Final console summary
  console.log(`\n${"=".repeat(70)}`);
  console.log(`ROUND 7 SUMMARY`);
  console.log(`${"=".repeat(70)}`);
  for (const v of variants) {
    const s = statsForVariant(v.name);
    console.log(`${v.name.padEnd(12)}: schema ${s.schemaPass}/${s.total} (${Math.round(100*s.schemaPass/s.total)}%) | multi-correctId: ${s.multiCorrectId} | critical: ${s.criticalFail} | avg: ${s.avgScore ?? "—"}`);
    for (const t of topics) {
      const ts2 = statsForVariant(v.name, t);
      console.log(`  ${t.padEnd(12)}: schema ${ts2.schemaPass}/${ts2.total} (${Math.round(100*ts2.schemaPass/ts2.total)}%) | multi-ci: ${ts2.multiCorrectId}`);
    }
  }
}

main().catch(console.error);
