"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";

const questions: QA[] = [
  { q: "Walk me through this project from start to finish.", a: "" },
  { q: "What was the most ambiguous part of the problem, and how did you deal with it?", a: "" },
  { q: "How did you go from 188 requirements to 52? What was your prioritization framework?", a: "" },
  { q: "Why six agents? How did you decide where one agent ended and another began?", a: "" },
  { q: "What does human-in-the-loop mean in practice here — and why 75% as the confidence threshold?", a: "" },
  { q: "Why did you scope FDE 1 so narrowly? What did you have to push back against?", a: "" },
  { q: "How did auditability shape the architecture? Can you give a concrete example?", a: "" },
  { q: "What was the biggest risk to the project, and how did you manage it?", a: "" },
  { q: "How did you handle disagreements with engineering on what to build?", a: "" },
  { q: "What would you do differently if you started this engagement over?", a: "" },
];

function PGEContent() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const searchParams = useSearchParams();
  const inIframe = searchParams.get("iframe") === "1";

  return (
    <main className="min-h-screen" style={{ background: "#faf9f6", color: "#20211e" }}>
      <InterviewDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} questions={questions} />
      <div style={{ maxWidth: "760px", margin: "0 auto", padding: "72px 40px 100px" }}>

        {/* Back + Questions */}
        <div className="flex items-center justify-between" style={{ marginBottom: "56px" }}>
          {!inIframe && (
            <Link href="/" style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f" }} className="hover:opacity-60 transition-opacity">
              ← Back
            </Link>
          )}
          {inIframe && <span />}
          <button
            onClick={() => setDrawerOpen(true)}
            style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", border: "1px solid #d8d7d0", padding: "6px 14px", cursor: "pointer", background: "transparent" }}
            className="hover:opacity-60 transition-opacity"
          >
            Questions
          </button>
        </div>

        {/* Eyebrow */}
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "16px" }}>Past Projects · SAP FDE · 2025–2026</p>

        {/* Title */}
        <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(36px, 5vw, 60px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "20px" }}>
          Grid Interconnection Intelligence
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "8px" }}>
          AI agent platform to manage the full lifecycle of energy interconnection for one of California&apos;s largest utilities.
        </p>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", color: "#a09f98", marginBottom: "64px" }}>Client: Pacific Gas &amp; Electric (PG&amp;E) · SAP FDE</p>

        <div>

          {/* --- The Problem --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The problem</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              A five-year process. A mandate to cut it in half.
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              PG&amp;E manages thousands of applications every year from solar farms, battery storage projects,
              and EV charging developers who want to connect to California&apos;s grid. The process — called
              interconnection — was taking up to five years. A California executive order mandated cutting
              that in half.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The bottleneck wasn&apos;t any single step. It was the gaps between steps. Applications arrived
              incomplete. Study assignments were done manually. Engineers ran grid simulations without knowing
              what parallel studies were happening on the same feeder. Cost estimates lived in engineering
              reports and had to be manually transcribed into SAP.
            </p>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(20px, 2.5vw, 28px)", lineHeight: 1.3, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              &ldquo;Do whatever you need to do to make it faster.&rdquo;
              <span style={{ display: "block", marginTop: "8px", fontFamily: "var(--font-inter)", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a09f98" }}>— PG&amp;E Operations Leadership</span>
            </blockquote>
          </div>

          {/* --- My Role --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>My role</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I joined as PM on the SAP FDE engagement. My job was to take 188 requirements gathered in
              Pre-Sprint 0 and turn them into a product — scoped, sequenced, and buildable. That meant
              running discovery with PG&amp;E&apos;s interconnection team, facilitating two full-day workshops
              with their engineering and operations leaders, and writing the PRDs that became the build spec
              for the engineering team.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              I also owned the prioritization decisions. With limited runway and a client under regulatory
              pressure, every scoping call was a tradeoff. I had to know which capabilities would move the
              needle and which were nice-to-have.
            </p>
          </div>

          {/* --- Discovery --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Discovery</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              188 requirements → 52 that mattered.
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I ran a two-day workshop with PG&amp;E&apos;s interconnection managers, distribution engineers,
              and their VP of Grid Operations. We worked through 13 candidate use cases across the full
              interconnection lifecycle.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I rated each one across four axes: client pain, client-perceived value, SAP PM pain,
              and level of effort to build. Four use cases came out High/High on both client pain and
              value: Agreement Intelligence, Financial Lifecycle, Construction Intelligence, and
              Financial True-up &amp; Settlement. Those became the core scope.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              188 requirements collapsed to 52 AI-addressable capabilities, organized into skill clusters
              that could be reused across agents rather than rebuilt for each one.
            </p>
          </div>

          {/* --- What We Built --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What we built</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "24px", maxWidth: "680px" }}>
              ICAP — the Intelligent Interconnection Application Platform — is a six-agent system that
              covers the full interconnection lifecycle.
            </p>
            <div>
              {[
                { label: "Intake Agent", desc: "Validates applications against Rule 21, detects deficiencies before study begins. Reduces the resubmission cycles that were adding weeks to every project." },
                { label: "Study Path & Orchestration Agent", desc: "Analyzes real-time feeder capacity and historical data to recommend study paths. Surfaces cross-project context at the moment of routing — the thing engineers said they needed most." },
                { label: "Cost Estimation Agent", desc: "Translates engineering study outputs into tariff-compliant cost buckets, generates 'not to exceed' estimates using ML on historical projects. Replaces manual transcription from engineering reports to SAP." },
                { label: "Execution Monitoring Agent", desc: "A construction control tower. Monitors SAP WBS data, field reports, crew schedules, material delivery, and customer readiness signals. Predicts delays before they become missed SLAs." },
                { label: "Settlement Agent", desc: "Financial true-up that ingests SAP actuals, matches them to estimates across thousands of WBS line items, and generates audit-ready invoices. Replaces a process that was taking 3–4 weeks per project." },
                { label: "Regulatory & Transparency Agent", desc: "Accepts regulatory changes as input, runs them against the full active pipeline, and returns an impact assessment: affected cases, financial exposure, SLA impact, recommended actions." },
              ].map(({ label, desc }) => (
                <div key={label} style={{ padding: "16px 0", borderTop: "1px solid #d8d7d0" }}>
                  <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "18px", letterSpacing: "-0.02em", color: "#20211e", marginBottom: "4px" }}>{label}</p>
                  <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.65, color: "#66675f" }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* --- Auditability --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The hardest design decision</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              Auditability first.
            </h2>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(20px, 2.5vw, 28px)", lineHeight: 1.3, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              &ldquo;If a regulator challenges a decision, where is the rationale stored?&rdquo;
              <span style={{ display: "block", marginTop: "8px", fontFamily: "var(--font-inter)", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a09f98" }}>— David Weisbrod, VP, PG&amp;E</span>
            </blockquote>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              This wasn&apos;t a feature request. It was a go/no-go constraint. We made auditability
              foundational — every agent run produces a traceable record, every human override is logged,
              every automated action is written to the activity trail before it executes.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              That decision shaped the architecture. We chose to build the coordination layer as a
              first-class system, not an afterthought. Without it, automation fragments and humans end up
              manually bridging the gaps between agents — which is exactly the problem we were hired to solve.
            </p>
          </div>

          {/* --- HITL --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Human-in-the-loop</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I pushed back early on the instinct to maximize automation. For a utility under regulatory
              scrutiny, with field workers who were already skeptical of new systems, trust had to be
              earned before autonomy could be extended.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              We designed a 2×2 autonomy model. Low-risk internal actions — routing notifications, queue
              sequencing, document validation — could run autonomously. High-risk outputs — regulatory
              impact assessments, agreement terms, cost commitments to customers — required human review.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              The Study Path Orchestration Agent operationalized this with a 75% confidence threshold:
              recommendations above it advanced automatically. Below 75%, the project paused and surfaced
              to a human reviewer with the agent&apos;s packaged decision options.
            </p>
          </div>

          {/* --- FDE 1 Scope --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>How I scoped FDE 1</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              After the full platform was designed, the question became what to build first. I scoped FDE 1
              as a Dynamic Work List — a single, focused capability that would demonstrate value immediately
              without requiring the full agent stack to be live.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The worklist surfaces five things for every project: which tasks are at risk of missing SLA,
              when the study is likely to finish, which tasks may be delayed, why the risk is happening,
              and what action to take next. Identify → explain → predict → recommend → handoff.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              I deliberately excluded Group Studies, construction, billing, and anything requiring real-time
              engineering data from DGST. Keeping the scope narrow let us ship something correct rather
              than something comprehensive.
            </p>
          </div>

          {/* --- Outcomes --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Outcomes</p>
            <div>
              {[
                "Production-ready prototype delivered and demonstrated to PGé's regulatory stakeholders",
                "188 requirements reduced to 52 AI-addressable capabilities, all mapped to agents with reusable skill clusters",
                "Study path assignment time target: from 2–5 business days (manual) to < 4 hours (Phase 1)",
                "Routing accuracy target: < 5% incorrect study path rate, down from ~15% with manual judgment",
                "Settlement true-up target: < 15 minutes (automated), down from 3–4 weeks (manual)",
                "A new SAP commercial model that ties AI value directly to client outcomes — not license fees",
              ].map((item) => (
                <div key={item} style={{ padding: "14px 0", borderTop: "1px solid #d8d7d0", fontFamily: "var(--font-inter)", fontSize: "15px", lineHeight: 1.5, color: "#66675f" }}>
                  — {item}
                </div>
              ))}
            </div>
          </div>

          {/* --- What I learned --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What I learned</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Enterprise AI products fail when they optimize for the AI and treat trust as a problem to solve later.
              At PG&amp;E, trust wasn&apos;t a soft goal — it was a hard constraint that governed the architecture,
              the autonomy model, and the sequencing of every capability.
            </p>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(20px, 2.5vw, 28px)", lineHeight: 1.3, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              Scope is a product decision, not a planning exercise.
            </blockquote>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              The difference between a prototype that earns a production contract and one that doesn&apos;t
              is almost always about what you chose not to build.
            </p>
          </div>

        </div>

        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", marginTop: "16px" }}>SAP FDE · 2025–2026 · David Lee, PM</p>

      </div>
    </main>
  );
}

export default function PGECaseStudy() {
  return (
    <Suspense>
      <PGEContent />
    </Suspense>
  );
}
