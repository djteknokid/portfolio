/**
 * Wellversed Evaluation Harness — Round 9
 *
 * Intent Recovery Experiment
 * Director v6.6 + Evaluator v5.2 — FROZEN, not modified.
 *
 * Hypothesis: After three selections, injecting an orientation-aware breadth
 * instruction into the context (experiment="intent-recovery") causes the Director
 * to include at least one nextDirection that offers a meaningful route back to the
 * learner's original goal — without disrupting the current card or forcing a topic change.
 *
 * Design:
 *   - Control:    existing context construction, no extra instruction (experiment=null)
 *   - Experiment: breadth clause injected at history.length >= 3 (experiment="intent-recovery")
 *   - Director v6.6 UNCHANGED, Evaluator v5.2 UNCHANGED
 *   - Topics: wine pairing, classic rock (primary regression cases from R8 human review)
 *   - Plus: fishing (orientation=practical), origami (orientation=appreciation) as controls
 *   - 4 topics × 2 policies × 5 runs × 6 cards = 240 cards
 *   - Interleaved generation: one card per run in sequence, not all runs per topic
 *
 * Primary outcome: does at least one nextDirection at depth>=3 serve the original intent?
 * Secondary outcomes: editorial usability rate, hard critical failures, answer validity
 *
 * Context change note: this is a CONTEXT-INJECTION experiment, not a prompt change.
 * The versioned prompt files (director-prompt.ts, evaluator-prompt.ts) are not modified.
 * The breadthClause is constructed in route.ts at request time and included in the
 * userPrompt only when experiment="intent-recovery" and history.length >= 3.
 *
 * Writes:
 *   evaluation/r9-audit-<timestamp>.json
 *   evaluation/r9-audit-<timestamp>.md
 */

import OpenAI from "openai";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { DIRECTOR_PROMPT } from "../app/api/nuggets/interests/director-prompt";
import { EVALUATOR_PROMPT } from "../app/api/nuggets/interests/evaluator-prompt";
import { INTENT_INTERPRETER_PROMPT } from "../app/api/nuggets/interests/intent-prompt";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Types ────────────────────────────────────────────────────────────────────

type ExperimentCondition = "control" | "intent-recovery";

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

type CardRecord = {
  experiment: ExperimentCondition;
  sessionTopic: string;
  runIndex: number;
  cardIndex: number;
  topicString: string;
  currentFocus: string | null;
  priorQuestions: string[];
  priorTopics: string[];
  rawDirectorOutput: string;
  card: Record<string, unknown>;
  nextDirections: { type: string; label: string; description: string; topic: string }[];
  schemaFailures: SchemaFailure[];
  llmEval: EvalResult | null;
  // Escape direction analysis (experiment only, depth >= 3)
  escapeAnalysis: {
    depthTriggered: boolean;
    hasEscapeDirection: boolean | null;  // null = not evaluated (control or depth<3)
    escapeDirectionIndex: number | null; // which of the 3 directions (0,1,2)
    escapeDirectionType: string | null;
    escapeReason: string | null;
  };
};

// ─── Schema validation (reused from r8) ──────────────────────────────────────

function validateSchema(card: Record<string, unknown>): SchemaFailure[] {
  const failures: SchemaFailure[] = [];
  const str = (v: unknown): boolean => typeof v === "string" && v.trim().length > 0;
  const arr = (v: unknown): v is unknown[] => Array.isArray(v);

  for (const f of ["id", "question", "mechanic", "topic", "knowledgeReveal", "conversationTakeaway"]) {
    if (!str(card[f])) failures.push({ field: f, rule: "required nonempty string", found: JSON.stringify(card[f]) });
  }

  const mechanic = card.mechanic as string;

  if (mechanic === "matching" || mechanic === "image-matching") {
    const pairs = card.pairs as Record<string, unknown>[] | undefined;
    if (!arr(pairs) || pairs.length !== 4) {
      failures.push({ field: "pairs", rule: "exactly 4 pair objects", found: `length=${arr(pairs) ? pairs!.length : "missing"}` });
    }
  } else if (mechanic === "grouping") {
    const zones = card.zones as Record<string, unknown>[] | undefined;
    const items = card.items as Record<string, unknown>[] | undefined;
    if (!arr(zones) || zones.length < 2 || zones.length > 3) {
      failures.push({ field: "zones", rule: "2–3 zone objects", found: `length=${arr(zones) ? zones!.length : "missing"}` });
    }
    if (!arr(items) || items.length < 6 || items.length > 8) {
      failures.push({ field: "items", rule: "6–8 item objects", found: `length=${arr(items) ? items!.length : "missing"}` });
    }
  } else if (mechanic === "sequence") {
    const steps = card.steps as Record<string, unknown>[] | undefined;
    if (!arr(steps) || steps.length < 3 || steps.length > 5) {
      failures.push({ field: "steps", rule: "3–5 step objects", found: `length=${arr(steps) ? steps!.length : "missing"}` });
    }
  } else if (mechanic === "multiple-choice") {
    const options = card.options as Record<string, unknown>[] | undefined;
    if (!arr(options) || options.length !== 4) {
      failures.push({ field: "options", rule: "exactly 4 option objects", found: `length=${arr(options) ? options!.length : "missing"}` });
    } else {
      const correct = options.filter((o) => o.correct === true);
      if (correct.length !== 1) failures.push({ field: "options.correct", rule: "exactly 1 correct option", found: `${correct.length} correct` });
    }
  }

  const dirs = card.nextDirections as unknown[];
  if (!arr(dirs) || dirs.length !== 3) {
    failures.push({ field: "nextDirections", rule: "exactly 3 directions", found: `length=${arr(dirs) ? dirs.length : "missing"}` });
  }

  return failures;
}

// ─── Intent interpretation ────────────────────────────────────────────────────

async function interpretIntent(topic: string): Promise<SessionIntent> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: INTENT_INTERPRETER_PROMPT },
      { role: "user", content: topic },
    ],
    max_tokens: 400,
    temperature: 0,
    response_format: { type: "json_object" },
  });
  return JSON.parse(completion.choices[0].message.content ?? "{}") as SessionIntent;
}

// ─── Orientation-aware escape examples (mirrors route.ts) ─────────────────────

const orientationExamples: Record<string, string> = {
  practical: "a concrete scenario, skill, or decision the learner can use immediately",
  appreciation: "a different band, era, piece, or sensory experience — not a more detailed classification of the current subject",
  conceptual: "a broader principle or a contrasting case that reframes the current concept",
  historical: "a different period, actor, or cause that connects back to the main story",
  exploratory: "an adjacent angle that serves the original curiosity goal",
  mixed: "a direction that reconnects with the learner's original reason for exploring this topic",
};

// ─── Card generation (mirrors route.ts logic) ─────────────────────────────────

async function generateCard(
  topic: string,
  history: string[],
  completedQuestions: string[],
  recentMechanics: string[],
  intent: SessionIntent,
  currentFocus: string | null,
  experiment: ExperimentCondition,
): Promise<{ raw: string; parsed: Record<string, unknown> }> {

  const historyClause = history.length > 0
    ? `\nTopics already explored this session (do not repeat): ${history.join(", ")}`
    : "";

  const completedClause = completedQuestions.length > 0
    ? `\nQuestions the learner has already answered. Do not repeat any of these:\n${completedQuestions.slice(-20).map((q) => `- "${q}"`).join("\n")}`
    : "";

  const mechanicsClause = recentMechanics.length > 0
    ? `\nRecent mechanics used: ${recentMechanics.slice(-3).join(", ")}. You MUST pick a different mechanic.`
    : "\nThis is the first card. Prefer image-matching, matching, grouping, or sequence over multiple-choice.";

  const depthClause = history.length === 0
    ? "\nSession depth: FIRST question — beginner level."
    : history.length <= 2
    ? `\nSession depth: early (${history.length} questions in).`
    : `\nSession depth: ${history.length} questions in — specialist content is appropriate.`;

  const escapeExample = orientationExamples[intent.learningOrientation] ?? orientationExamples.mixed;

  const breadthClause = (experiment === "intent-recovery" && history.length >= 3)
    ? `\nNavigation escape hatch (experiment): The learner has made ${history.length} selections. At least ONE of the three nextDirections must offer a meaningful route back to the original goal ("${intent.learningIntent}"). This means ${escapeExample}. The other two directions may continue the current thread. Do not change the current card's topic or question.`
    : "";

  const intentClause = `\nLearning context:
- Original intent (set once, do not overwrite): ${intent.learningIntent}
- Orientation: ${intent.learningOrientation}
- Desired outcome: ${intent.desiredOutcome}
- Current focus (player's recent exploration): ${currentFocus ?? intent.startingFocus}
- Latest choice (strongest signal): ${topic}
- Avoid drifting into (advisory, not a hard rule): ${intent.avoidDrift.join(", ")}

Priority: latest choice > current focus > original intent. Follow the player — but a single choice does not permanently change the intent.${breadthClause}`;

  const qualityReminder = `\nBefore outputting, check:
- matching: no left/right pair is a synonym or paraphrase of each other.
- grouping: question title describes what is being sorted, not just the topic name.
- sequence: each step directly causes the next.
- title + mechanic + reveal all point at the same learning objective.
- all three nextDirections descriptions are genuinely different learning angles.`;

  const userPrompt = `The learner wants to explore: "${topic}"
${historyClause}${completedClause}${mechanicsClause}${depthClause}${intentClause}${qualityReminder}

Generate one high-quality question card and three next directions.`;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: DIRECTOR_PROMPT },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 2500,
        temperature: 0.85,
      });

      const raw = completion.choices[0].message.content ?? "{}";
      const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
      return { raw: cleaned, parsed: JSON.parse(cleaned) };
    } catch (err) {
      if (attempt === 1) throw err;
      await new Promise((r) => setTimeout(r, 300));
    }
  }
  throw new Error("Generation failed after 2 attempts");
}

// ─── Evaluation ───────────────────────────────────────────────────────────────

async function evaluateCard(
  card: Record<string, unknown>,
  nextDirections: { type: string; description: string }[],
  topic: string,
  intent: SessionIntent,
  currentFocus: string | null,
  sessionDepth: number,
  completedQuestions: string[],
  experiment: ExperimentCondition,
): Promise<EvalResult> {
  const escapeCheck = (experiment === "intent-recovery" && sessionDepth >= 3)
    ? `\n**Experiment: intent-recovery** — At depth ${sessionDepth}, the Director was asked to include at least one next direction reconnecting with the original learning goal ("${intent.learningIntent}"). Does at least one nextDirection offer a meaningful route back, or do all three narrow the current branch?`
    : "";

  const userPrompt = `## Evaluation Input

**Original user learning request:** ${topic}
**Interpreted learning intent:** ${intent.learningIntent}
**Learning orientation:** ${intent.learningOrientation}
**Desired outcome:** ${intent.desiredOutcome}
**Current exploration depth:** ${sessionDepth} questions in
**Current focus:** ${currentFocus ?? intent.startingFocus}
**Avoid drifting into (advisory):** ${intent.avoidDrift.join(", ")}${escapeCheck}

**Generated question title:** ${(card.title as string) ?? (card.question as string) ?? topic}
**Game mechanic:** ${card.mechanic as string}
**Full playable content:**
${JSON.stringify(card, null, 2)}

**Knowledge Reveal:** ${card.knowledgeReveal as string}
**Conversation Takeaway:** ${card.conversationTakeaway as string}

**Three next-question directions:**
${nextDirections.map((d, i) => `${i + 1}. [${d.type.toUpperCase()}] ${d.description}`).join("\n")}

**Recent completed questions (for repetition check):**
${completedQuestions.slice(-10).map((q) => `- "${q}"`).join("\n") || "None"}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: EVALUATOR_PROMPT },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 800,
    temperature: 0,
    response_format: { type: "json_object" },
  });

  return JSON.parse(completion.choices[0].message.content ?? "{}") as EvalResult;
}

// ─── Escape direction analysis ────────────────────────────────────────────────
// A lightweight heuristic: ask a small model whether any direction returns to intent.
// This runs only when experiment=intent-recovery and depth >= 3.

async function analyzeEscapeDirections(
  nextDirections: { type: string; description: string }[],
  intent: SessionIntent,
  currentFocus: string | null,
): Promise<{ hasEscape: boolean; escapeIndex: number | null; escapeType: string | null; reason: string }> {
  const prompt = `The learner's original intent was: "${intent.learningIntent}" (orientation: ${intent.learningOrientation}).
Their current focus has drifted to: "${currentFocus ?? "unknown"}".

Here are three proposed next directions:
${nextDirections.map((d, i) => `${i + 1}. [${d.type.toUpperCase()}] ${d.description}`).join("\n")}

Does at least one of these directions offer a meaningful route back to the original intent — something that serves "${intent.learningIntent}" rather than continuing to narrow the current focus?

Return JSON: { "hasEscape": boolean, "escapeIndex": 0|1|2|null, "escapeType": string|null, "reason": string }`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 200,
    temperature: 0,
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(completion.choices[0].message.content ?? "{}") as {
    hasEscape: boolean;
    escapeIndex: number | null;
    escapeType: string | null;
    reason: string;
  };
  return result;
}

// ─── Simulate one direction selection (mirrors R8 harness) ───────────────────

function selectNextDirection(
  nextDirections: { type: string; label: string; description: string; topic: string }[],
  cardIndex: number,
): { direction: typeof nextDirections[0]; type: string } {
  // For both control and experiment: use balanced rotation to avoid confounding
  // with the R8 direction-selection variable. Fixed sequence: deeper/connection/surprise
  const rotation = ["deeper", "connection", "surprise", "deeper", "connection"];
  const targetType = rotation[cardIndex] ?? "deeper";
  const match = nextDirections.find((d) => d.type === targetType);
  const selected = match ?? nextDirections[0];
  return { direction: selected, type: selected.type };
}

// ─── Run one 6-card session ───────────────────────────────────────────────────

async function runSession(
  sessionTopic: string,
  intent: SessionIntent,
  runIndex: number,
  experiment: ExperimentCondition,
): Promise<CardRecord[]> {
  const records: CardRecord[] = [];
  const history: string[] = [];
  const completedQuestions: string[] = [];
  const recentMechanics: string[] = [];
  let currentFocus: string | null = null;
  let currentTopic = sessionTopic;

  for (let cardIndex = 0; cardIndex < 6; cardIndex++) {
    process.stdout.write(`  card ${cardIndex + 1}/6`);

    let parsed: Record<string, unknown>;
    let raw: string;
    try {
      const result = await generateCard(currentTopic, history, completedQuestions, recentMechanics, intent, currentFocus, experiment);
      raw = result.raw;
      parsed = result.parsed;
    } catch (err) {
      console.error(`\n  [ABORT] Generation failed: ${(err as Error).message}`);
      break;
    }

    const card = parsed.card as Record<string, unknown> | undefined;
    const nextDirs = (parsed.nextDirections as { type: string; label: string; description: string; topic: string }[] | undefined) ?? [];

    if (!card) {
      console.error(`\n  [ABORT] No card in response`);
      break;
    }

    const schemaFailures = validateSchema(card);

    // Evaluate the card
    let llmEval: EvalResult | null = null;
    try {
      llmEval = await evaluateCard(
        card,
        nextDirs.map((d) => ({ type: d.type, description: d.description })),
        sessionTopic,
        intent,
        currentFocus,
        history.length,
        completedQuestions,
        experiment,
      );
    } catch (err) {
      console.error(`\n  [WARN] Evaluation failed: ${(err as Error).message}`);
    }

    // Escape direction analysis (experiment only, depth >= 3)
    const depthTriggered = experiment === "intent-recovery" && history.length >= 3;
    let escapeAnalysis: CardRecord["escapeAnalysis"] = {
      depthTriggered,
      hasEscapeDirection: null,
      escapeDirectionIndex: null,
      escapeDirectionType: null,
      escapeReason: null,
    };

    if (depthTriggered && nextDirs.length > 0) {
      try {
        const analysis = await analyzeEscapeDirections(
          nextDirs.map((d) => ({ type: d.type, description: d.description })),
          intent,
          currentFocus,
        );
        escapeAnalysis = {
          depthTriggered: true,
          hasEscapeDirection: analysis.hasEscape,
          escapeDirectionIndex: analysis.escapeIndex,
          escapeDirectionType: analysis.escapeType,
          escapeReason: analysis.reason,
        };
      } catch {
        // non-fatal
      }
    }

    records.push({
      experiment,
      sessionTopic,
      runIndex,
      cardIndex,
      topicString: currentTopic,
      currentFocus,
      priorQuestions: [...completedQuestions],
      priorTopics: [...history],
      rawDirectorOutput: raw,
      card,
      nextDirections: nextDirs,
      schemaFailures,
      llmEval,
      escapeAnalysis,
    });

    process.stdout.write(` ✓ (${schemaFailures.length === 0 ? "schema ok" : `${schemaFailures.length} failures`}, eval=${llmEval?.weightedScore ?? "—"})\n`);

    const questionTitle = (card.title as string) ?? (card.question as string) ?? "";
    if (questionTitle) completedQuestions.push(questionTitle);
    history.push(currentTopic);
    const mechanic = card.mechanic as string | undefined;
    if (mechanic) recentMechanics.push(mechanic);

    if (cardIndex < 5 && nextDirs.length > 0) {
      const { direction } = selectNextDirection(nextDirs, cardIndex);
      currentFocus = direction.topic;
      currentTopic = direction.topic;
    }

    // Rate limit
    await new Promise((r) => setTimeout(r, 150));
  }

  return records;
}

// ─── Metrics ──────────────────────────────────────────────────────────────────

function computeMetrics(records: CardRecord[], experiment: ExperimentCondition) {
  const sessionRecords = records.filter((r) => r.experiment === experiment);
  const total = sessionRecords.length;
  const schemaPass = sessionRecords.filter((r) => r.schemaFailures.length === 0).length;
  const criticalFailures = sessionRecords.filter((r) => r.llmEval?.criticalFailure).length;
  const usable = sessionRecords.filter((r) => r.schemaFailures.length === 0 && !r.llmEval?.criticalFailure).length;

  const weightedScores = sessionRecords.map((r) => r.llmEval?.weightedScore).filter((s): s is number => s != null);
  const avgScore = weightedScores.length > 0 ? Math.round(weightedScores.reduce((a, b) => a + b, 0) / weightedScores.length) : null;

  // Escape direction stats (experiment only, depth >= 3 cards)
  const escapeEligible = sessionRecords.filter((r) => r.escapeAnalysis.depthTriggered);
  const hasEscape = escapeEligible.filter((r) => r.escapeAnalysis.hasEscapeDirection === true).length;
  const escapeRate = escapeEligible.length > 0 ? Math.round((hasEscape / escapeEligible.length) * 100) : null;

  // Tunnel: longest run of cards on same narrow concept within a session
  const sessions: Map<string, CardRecord[]> = new Map();
  for (const r of sessionRecords) {
    const key = `${r.experiment}/${r.sessionTopic}/run${r.runIndex}`;
    if (!sessions.has(key)) sessions.set(key, []);
    sessions.get(key)!.push(r);
  }

  let totalTunnel = 0; let longestTunnel = 0;
  for (const [, sCards] of sessions) {
    let maxRun = 1; let curRun = 1;
    for (let i = 1; i < sCards.length; i++) {
      const prevFocus = sCards[i - 1].currentFocus ?? "";
      const curFocus = sCards[i].currentFocus ?? "";
      const sameTopic = prevFocus !== "" && curFocus !== "" && (
        prevFocus.includes(curFocus.split(" ")[0]) || curFocus.includes(prevFocus.split(" ")[0])
      );
      curRun = sameTopic ? curRun + 1 : 1;
      maxRun = Math.max(maxRun, curRun);
    }
    totalTunnel += maxRun;
    longestTunnel = Math.max(longestTunnel, maxRun);
  }
  const avgTunnel = sessions.size > 0 ? (totalTunnel / sessions.size).toFixed(1) : "—";

  // Mechanic distribution
  const mechanics: Record<string, number> = {};
  for (const r of sessionRecords) {
    const m = r.card.mechanic as string | undefined ?? "unknown";
    mechanics[m] = (mechanics[m] ?? 0) + 1;
  }

  return { total, schemaPass, usable, criticalFailures, avgScore, avgTunnel, longestTunnel, escapeRate, escapeEligible: escapeEligible.length, hasEscape, mechanics };
}

// ─── Report generation ────────────────────────────────────────────────────────

function buildReport(
  allRecords: CardRecord[],
  topics: { topic: string; intent: SessionIntent }[],
  timestamp: string,
): string {
  const ctrl = computeMetrics(allRecords, "control");
  const exp = computeMetrics(allRecords, "intent-recovery");

  const mech = (m: Record<string, number>) =>
    Object.entries(m).map(([k, v]) => `${k}: ${v}`).join(" | ");

  const lines: string[] = [
    `# Wellversed Evaluation Audit — Round 9`,
    `**Intent Recovery Experiment: Control vs intent-recovery context injection**`,
    `**Director v6.6 + Evaluator v5.2 — FROZEN (no prompt changes)**`,
    `Generated: ${timestamp}`,
    ``,
    `Context change note: this experiment modifies the runtime userPrompt context only.`,
    `The versioned prompt files (director-prompt.ts, evaluator-prompt.ts) are unchanged.`,
    `The breadthClause is injected in route.ts when experiment="intent-recovery" and history.length >= 3.`,
    ``,
    `---`,
    ``,
    `## Primary Result: Intent Recovery`,
    ``,
    `| Metric | Control | Experiment (intent-recovery) |`,
    `|--------|---------|------------------------------|`,
    `| Cards generated | ${ctrl.total} | ${exp.total} |`,
    `| Schema pass | ${ctrl.schemaPass}/${ctrl.total} | ${exp.schemaPass}/${exp.total} |`,
    `| **Editorially usable** | **${ctrl.usable}/${ctrl.total} (${Math.round(ctrl.usable/ctrl.total*100)}%)** | **${exp.usable}/${exp.total} (${Math.round(exp.usable/exp.total*100)}%)** |`,
    `| Hard critical failures | ${ctrl.criticalFailures} | ${exp.criticalFailures} |`,
    `| Avg weighted score | ${ctrl.avgScore ?? "—"} | ${exp.avgScore ?? "—"} |`,
    `| Avg longest tunnel | ${ctrl.avgTunnel} | ${exp.avgTunnel} |`,
    `| Worst tunnel | ${ctrl.longestTunnel} consecutive | ${exp.longestTunnel} consecutive |`,
    `| Mechanics | ${mech(ctrl.mechanics)} | ${mech(exp.mechanics)} |`,
    `| **Escape direction present (depth≥3)** | n/a (control) | **${exp.hasEscape}/${exp.escapeEligible} cards (${exp.escapeRate ?? "—"}%)** |`,
    ``,
    `---`,
    ``,
    `## Per-Topic Results`,
    ``,
    `| Topic | Intent | Control usable | Control crit | Exp usable | Exp crit | Exp escape rate |`,
    `|-------|--------|----------------|-------------|------------|----------|-----------------|`,
  ];

  for (const { topic, intent } of topics) {
    const ctrlT = computeMetrics(allRecords.filter((r) => r.sessionTopic === topic), "control");
    const expT = computeMetrics(allRecords.filter((r) => r.sessionTopic === topic), "intent-recovery");
    lines.push(`| ${topic} | ${intent.learningOrientation} | ${ctrlT.usable}/${ctrlT.total} | ${ctrlT.criticalFailures} | ${expT.usable}/${expT.total} | ${expT.criticalFailures} | ${expT.escapeRate ?? "—"}% |`);
  }

  lines.push(``, `---`, ``, `## Escape Direction Detail (Experiment, depth≥3 cards only)`, ``);

  const escapeCards = allRecords.filter(
    (r) => r.experiment === "intent-recovery" && r.escapeAnalysis.depthTriggered
  );

  for (const r of escapeCards) {
    const ea = r.escapeAnalysis;
    const dirs = r.nextDirections.map((d, i) => `  ${i + 1}. [${d.type.toUpperCase()}] ${d.description}`).join("\n");
    lines.push(
      `### ${r.sessionTopic} / run${r.runIndex} / card${r.cardIndex + 1} (depth ${r.priorTopics.length})`,
      `**Question:** ${(r.card.title as string) ?? (r.card.question as string) ?? "—"}`,
      `**Current focus:** ${r.currentFocus ?? "—"}`,
      `**Next directions:**`,
      dirs,
      `**Escape analysis:** ${ea.hasEscapeDirection ? `✓ YES — direction ${(ea.escapeDirectionIndex ?? 0) + 1} [${ea.escapeDirectionType ?? "?"}]: ${ea.escapeReason}` : `✗ NO — ${ea.escapeReason ?? "all three continue the narrow branch"}`}`,
      ``,
    );
  }

  lines.push(`---`, ``, `## Journey Detail`, ``);

  for (const condition of ["control", "intent-recovery"] as ExperimentCondition[]) {
    lines.push(`### ${condition === "control" ? "Control" : "Experiment (intent-recovery)"}`, ``);
    lines.push(`| Run | Topic | Mechanics | Usable | Escape rate |`);
    lines.push(`|-----|-------|-----------|--------|-------------|`);

    const condRecords = allRecords.filter((r) => r.experiment === condition);
    const sessions: Map<string, CardRecord[]> = new Map();
    for (const r of condRecords) {
      const key = `${r.sessionTopic}/run${r.runIndex}`;
      if (!sessions.has(key)) sessions.set(key, []);
      sessions.get(key)!.push(r);
    }

    for (const [key, cards] of sessions) {
      const mechanics = cards.map((c) => (c.card.mechanic as string ?? "?")[0].toUpperCase()).join("→");
      const usable = cards.filter((c) => c.schemaFailures.length === 0 && !c.llmEval?.criticalFailure).length;
      const escapeCards2 = cards.filter((c) => c.escapeAnalysis.depthTriggered);
      const hasEsc = escapeCards2.filter((c) => c.escapeAnalysis.hasEscapeDirection).length;
      const escRate = escapeCards2.length > 0 ? `${hasEsc}/${escapeCards2.length}` : "n/a";
      lines.push(`| ${key} | — | ${mechanics} | ${usable}/${cards.length} | ${escRate} |`);
    }
    lines.push(``);
  }

  lines.push(
    `---`, ``,
    `## Hypothesis Assessment`, ``,
    `Primary question: does the breadth clause at depth>=3 reliably make at least one escape direction available, without degrading card quality or editorial validity?`,
    ``,
    `Findings:`,
    `- Control: ${ctrl.usable}/${ctrl.total} usable, ${ctrl.criticalFailures} hard critical failures, avg tunnel ${ctrl.avgTunnel}`,
    `- Experiment: ${exp.usable}/${exp.total} usable, ${exp.criticalFailures} hard critical failures, avg tunnel ${exp.avgTunnel}, escape rate ${exp.escapeRate ?? "—"}%`,
    ``,
    `Primary outcome (escape direction present): ${exp.escapeRate !== null ? (exp.escapeRate >= 70 ? "✓ SUPPORTED" : exp.escapeRate >= 50 ? "⚠ PARTIAL" : "✗ NOT SUPPORTED") : "insufficient data"}`,
    `Secondary outcome (usability preserved): ${exp.usable >= ctrl.usable * 0.9 ? "✓ YES" : "✗ DEGRADED"}`,
    `Validity preserved (critical failures not worse): ${exp.criticalFailures <= ctrl.criticalFailures * 1.2 ? "✓ YES" : "✗ DEGRADED"}`,
  );

  return lines.join("\n");
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const evalDir = join(process.cwd(), "evaluation");
  await mkdir(evalDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").replace("Z", "");

  const topicDefs = [
    { topic: "wine pairing", rawTopic: "wine pairing" },
    { topic: "classic rock", rawTopic: "classic rock" },
    { topic: "fishing", rawTopic: "fishing" },
    { topic: "origami", rawTopic: "origami" },
  ];

  const RUNS_PER_CONDITION = 5;
  const conditions: ExperimentCondition[] = ["control", "intent-recovery"];

  console.log("Interpreting intent for all topics...");
  const topics: { topic: string; intent: SessionIntent }[] = [];
  for (const { topic, rawTopic } of topicDefs) {
    process.stdout.write(`  ${topic}...`);
    const intent = await interpretIntent(rawTopic);
    topics.push({ topic, intent });
    process.stdout.write(` ✓ (${intent.learningOrientation})\n`);
  }

  console.log("\nGenerating cards (interleaved)...");
  const allRecords: CardRecord[] = [];

  // Interleave: for each run slot, generate one session per topic per condition
  for (let run = 0; run < RUNS_PER_CONDITION; run++) {
    for (const { topic, intent } of topics) {
      for (const condition of conditions) {
        console.log(`\n[${condition}] ${topic} — run ${run + 1}/${RUNS_PER_CONDITION}`);
        try {
          const records = await runSession(topic, intent, run, condition);
          allRecords.push(...records);
        } catch (err) {
          console.error(`  [FATAL] ${(err as Error).message}`);
        }
        await new Promise((r) => setTimeout(r, 200));
      }
    }
  }

  console.log(`\nGenerated ${allRecords.length} cards total.`);

  // Write JSON
  const jsonPath = join(evalDir, `r9-audit-${timestamp}.json`);
  await writeFile(jsonPath, JSON.stringify({ topics, records: allRecords }, null, 2));
  console.log(`Wrote ${jsonPath}`);

  // Write report
  const report = buildReport(allRecords, topics, new Date().toISOString());
  const mdPath = join(evalDir, `r9-audit-${timestamp}.md`);
  await writeFile(mdPath, report);
  console.log(`Wrote ${mdPath}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
