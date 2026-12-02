"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";

const questions: QA[] = [
  { q: "Walk me through this project — what problem were you solving and for who?", a: "We were solving a maintenance data quality problem for Rio Tinto, one of the world's largest mining companies. The specific users were their planners — a role that sits at the centre of industrial maintenance operations. Planners are responsible for building and maintaining the templates (called task lists) that define every job: which operations to perform, how many hours each should take, which materials are needed, and who does the work. They're not field workers — they're the people who make sure field workers have accurate, up-to-date instructions before they start. At a site like Yarwun, a planner might be responsible for hundreds of task lists across different equipment types and maintenance cycles.\n\nThe problem was that those task lists were stale. No one owned the feedback loop from actual job execution back to the template. Every time reality diverged from the plan, planners corrected it manually — and the template stayed wrong for the next time.\n\nThat said, the nature of an FDE engagement is different from custom client work. We don't build bespoke software for a single customer and hand it over. The model is: a client brings us a use case, and we evaluate whether the underlying problem is prevalent across their industry. If it is — if mining, oil and gas, utilities, and manufacturing all have the same gap — then SAP builds the product, owns the IP, and the client gets early access as a design partner. Rio Tinto was the design partner that validated the use case. The product we built is reusable across any SAP PM customer with stale task lists." },
  { q: "What did you learn in Brisbane that most changed your original assumptions?", a: "" },
  { q: "What is a task list in SAP PM and why do they drift?", a: "" },
  { q: "How did you decide which four variance types to ship in Phase 1?", a: "" },
  { q: "What is the control key and why does it matter for this product?", a: "" },
  { q: "Why did you require a discard reason on every declined recommendation?", a: "" },
  { q: "What's the difference between a supervisor role and an approver role here?", a: "" },
  { q: "How did you think about the Phase 1 → Phase 2 autonomy gate?", a: "" },
  { q: "You said 'you're not the owner, you're the custodian' — what does that mean for product decisions?", a: "" },
  { q: "Why does this product scale to other SAP PM customers — what's the reuse thesis?", a: "" },
  { q: "What was the biggest risk to the project and how did you manage it?", a: "" },
  { q: "What would you do differently?", a: "" },
];

function RioTintoContent() {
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
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "16px" }}>Current Project · SAP FDE · 2026</p>

        {/* Title */}
        <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(36px, 5vw, 60px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "20px" }}>
          AI Agent for Industrial Maintenance
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "8px" }}>
          Recommends improvements to maintenance plans based on historical operational data.
        </p>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", color: "#a09f98", marginBottom: "64px" }}>Client: Rio Tinto · Plant 2030, Yarwun Operations (Queensland, AU)</p>

        <div>

          {/* --- About the Client --- */}
          {/* --- About the client --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>About the client</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Rio Tinto is a ~$200B Australian mining company with hundreds of sites globally. Each site
              maintains thousands of pieces of heavy equipment — assets that cost millions to replace and
              require thousands of engineer-hours per year to maintain. Because jobs recur, they build
              reusable templates called task lists: pre-defined instructions for every step, material, and
              labour estimate. When a job is raised, the task list is attached and the work order is
              generated from it.
            </p>
          </div>

          {/* --- The Problem --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The problem</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              Task lists are written once and never updated.
            </h2>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(20px, 2.5vw, 28px)", lineHeight: 1.3, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              &ldquo;Task lists almost never get updated. The correct maintenance plan sits in someone&apos;s
              head. It&apos;s tribal knowledge.&rdquo;
              <span style={{ display: "block", marginTop: "8px", fontFamily: "var(--font-inter)", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a09f98" }}>— Planning superintendent, Yarwun</span>
            </blockquote>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(20px, 2.5vw, 28px)", lineHeight: 1.3, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              &ldquo;Everything is based on manual feedback right now. Nothing automated.&rdquo;
              <span style={{ display: "block", marginTop: "8px", fontFamily: "var(--font-inter)", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a09f98" }}>— Planner scheduler, Yarwun</span>
            </blockquote>
          </div>

          {/* --- Users --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The users</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Planner schedulers</strong> own maintenance
              task lists, work orders, materials, and scheduling. Much of their operational knowledge
              remains undocumented.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Planning superintendents</strong> oversee team
              performance, identify bottlenecks, and monitor recommendation adoption — without being part
              of the approval workflow.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Operations VPs</strong> focus on AI accuracy,
              adoption, operational performance, and ROI rather than individual recommendations.
            </p>
          </div>

          {/* --- My Role --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>My role</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              PM on the SAP FDE engagement. FDE is not custom development — the model is to find a use
              case prevalent across an industry, validate it with a design partner, build a reusable
              product, and retain the IP. Rio Tinto validated the use case. The product applies to any
              SAP Plant Maintenance customer with drifting task lists.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              I owned discovery, a four-day workshop in Brisbane, scope, PRDs, and worked with
              engineering and design through to production prototype. I was the primary product voice in
              all Rio Tinto sessions and managed VP alignment at SAP.
            </p>
          </div>

          {/* --- Discovery --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What discovery changed</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              Three things Brisbane changed.
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Control key is the decision filter.</strong>{" "}
              PM09 operations are never time-confirmed by design — they carry field operator instructions.
              Flagging them as &ldquo;not confirmed&rdquo; is noise. Without the control key on the
              recommendation card, planners couldn&apos;t make the call. We added it.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Supervisors consult — they don&apos;t approve.</strong>{" "}
              I assumed supervisors were in the approval chain. They&apos;re not. Authority runs planner
              → senior planner → superintendent. This cut the supervisor view from a workflow to a
              read-only cockpit.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Terminology reveals model assumptions.</strong>{" "}
              Our label &ldquo;Unperformed Op&rdquo; was wrong. We renamed it &ldquo;Not Confirmed Op&rdquo;
              and propagated the change to specs and code. What looked like a copy edit was a model error.
            </p>
          </div>

          {/* --- What We Built --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What we built</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>Four recommendation types, each mapped to a detectable pattern in closed work order data:</p>
            <div style={{ marginTop: "8px" }}>
              {[
                { label: "Effort Variance", desc: "Operations where actual hours consistently deviate from the template." },
                { label: "Material Quantity", desc: "Materials where issued quantity consistently differs from planned. Compared directly to goods issue, not work order quantity." },
                { label: "Unused Material", desc: "Materials in the template never consumed across a statistical window." },
                { label: "Not Confirmed Op", desc: "Operations rarely time-confirmed, surfaced with control key so planners can immediately distinguish structural gaps from operational ones." },
              ].map(({ label, desc }) => (
                <div key={label} style={{ padding: "16px 0", borderTop: "1px solid #d8d7d0" }}>
                  <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "18px", letterSpacing: "-0.02em", color: "#20211e", marginBottom: "4px" }}>{label}</p>
                  <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.65, color: "#66675f" }}>{desc}</p>
                </div>
              ))}
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginTop: "24px", maxWidth: "680px" }}>
              Planners accept, edit, or discard with a reason. Accepted changes write back to SAP via
              direct ECC API — originally scoped as a ServiceNow ticket until Rio Tinto confirmed API
              access.
            </p>
          </div>

          {/* --- Key Decisions --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Three decisions that shaped it</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Planner group as the first filter.</strong>{" "}
              A tool that surfaces irrelevant items on the first screen is a tool planners stop opening.
              The view collapses to the logged-in user&apos;s groups by default.
            </p>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(20px, 2.5vw, 28px)", lineHeight: 1.3, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              &ldquo;You&apos;re not the owner — you&apos;re the custodian.&rdquo;
            </blockquote>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Discard reason as institutional memory.</strong>{" "}
              When a planner leaves and another takes over, past decisions need to be legible. Without
              discard reasons, the same recommendation resurfaces and the same manual decision gets made again.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Supervisor scope: visibility only.</strong>{" "}
              Dwell time, aging queues, team adoption — read-only. No approval workflow. The planner
              view is already where decisions happen.
            </p>
          </div>

          {/* --- Phase 1 → 2 --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Phase 1 → Phase 2</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Phase 1 is fully human-in-the-loop — every recommendation requires a planner decision
              before anything touches SAP. The goal is to establish a baseline acceptance rate and
              collect the decision data needed to validate autonomy.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Phase 2 unlocks autonomous execution for a narrow slice: high-confidence, low-risk routine
              tasks. Per-class fallback: if confidence drops, that asset class reverts to human review
              automatically. Autonomy is earned, not assumed.
            </p>
          </div>

          {/* --- Outcomes --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Outcomes</p>
            <div>
              {[
                "Production prototype shipped and demoed to VP and Rio Tinto stakeholders, Oct 2026",
                "Four recommendation types live across all variance categories",
                "Direct SAP ECC API write-back confirmed; ServiceNow dependency removed",
                "Reusability validated: BHP independently pursuing the same use case via separate SAP team",
              ].map((item) => (
                <div key={item} style={{ padding: "14px 0", borderTop: "1px solid #d8d7d0", fontFamily: "var(--font-inter)", fontSize: "15px", lineHeight: 1.5, color: "#66675f" }}>
                  — {item}
                </div>
              ))}
            </div>
          </div>

          {/* --- What I Learned --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What I learned</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Domain fluency is not optional. SAP PM is a 30-year-old schema designed for transaction
              processing. The gap between what a field is named and what planners actually put in it is
              where product decisions go wrong.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Enterprise AI products need to be legible to the person who inherits them, not just useful
              to the person using them today. That&apos;s not compliance — it&apos;s the institution&apos;s
              reason to trust the system long-term.
            </p>
          </div>

        </div>

        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", marginTop: "16px" }}>SAP FDE · 2026 · David Lee, PM</p>

      </div>
    </main>
  );
}

export default function RioTintoCaseStudy() {
  return (
    <Suspense>
      <RioTintoContent />
    </Suspense>
  );
}
