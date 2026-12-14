"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";
import { timeAgo } from "@/lib/timeAgo";

const POST_DATE = "2026-12-14";

const questions: QA[] = [
  { q: "What made you first realize 'UX' wasn't the right frame for autonomous agents?", a: "" },
  { q: "How do you distinguish between a supervisor role and a traditional manager role — are they the same thing?", a: "" },
  { q: "What's the hardest part of Exceptions to design well — and why does it usually get it wrong?", a: "" },
  { q: "Does Governance design require a different skillset than what most UX designers have today?", a: "" },
  { q: "When HITL becomes the exception rather than the default, how does that change the emotional experience of using the product?", a: "" },
  { q: "What would a career path look like for a designer who wants to specialize in Supervisor Experience?", a: "" },
];

function BlogPostContent() {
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
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "16px" }}>Blog · {timeAgo(POST_DATE)}</p>

        {/* Title */}
        <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(32px, 5vw, 54px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "20px" }}>
          When AI Agents Do Everything for You, It&apos;s No Longer User Experience. It&apos;s Supervisor Experience.
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "40px", maxWidth: "620px" }}>
          When AI becomes autonomous, the role of the human fundamentally changes — and so must the experience we design for them.
        </p>

        {/* Hero image */}
        <div style={{ marginBottom: "56px" }}>
          <Image
            src="/blog-supervisor-experience-hero.png"
            alt="Supervisor Experience (SX) — The Core UI for Supervising an Autonomous AI Agent"
            width={1270}
            height={952}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        <div style={{ borderTop: "1px solid #d8d7d0" }}>

          {/* The shift */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              When AI agents become autonomous — making decisions and executing tasks independently — what happens to UX?
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              To answer that question, we first need to understand how the role of the human has changed. You&apos;re no longer performing tasks or validating every decision. Instead, you&apos;re overseeing agents that do the work on your behalf.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              Congratulations. You&apos;ve just been promoted to supervisor.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              And if the role of the human fundamentally changes, so must the experience we design. I&apos;d like to call this <strong style={{ color: "#20211e" }}>Supervisor Experience (SX)</strong>.
            </p>
          </div>

          {/* The four components */}
          <div style={{ padding: "48px 0 32px" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The framework</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              The Four Components of SX
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Once an AI agent is operational and autonomously executing its assigned responsibilities, there are four fundamental design components every supervisor needs.
            </p>
          </div>

          {/* 01 Results */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>01</span>
              <div>
                <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e", marginBottom: "4px" }}>Results</p>
                <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#52634b", fontWeight: 600 }}>Is it delivering business value?</p>
              </div>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px", marginBottom: "12px" }}>
              The supervisor needs to understand whether the agent is delivering expected business value. Not operational status — outcomes.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.6, color: "#a09f98", maxWidth: "680px" }}>
              <em>UI example:</em> A performance dashboard showing business KPIs, performance trends, and outcomes against expected targets.
            </p>
          </div>

          {/* 02 Status */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>02</span>
              <div>
                <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e", marginBottom: "4px" }}>Status</p>
                <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#52634b", fontWeight: 600 }}>Is it operating as expected?</p>
              </div>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px", marginBottom: "12px" }}>
              The supervisor needs confidence that the agent is running, connected, and healthy — without having to dig to find out.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.6, color: "#a09f98", maxWidth: "680px" }}>
              <em>UI example:</em> An operational dashboard showing agent availability, data connectivity, task execution, and system health.
            </p>
          </div>

          {/* 03 Exceptions */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>03</span>
              <div>
                <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e", marginBottom: "4px" }}>Exceptions</p>
                <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#52634b", fontWeight: 600 }}>What needs my attention?</p>
              </div>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px", marginBottom: "12px" }}>
              The supervisor needs to identify and resolve situations where the agent needs human intervention. This is where the human-in-the-loop experience lives — not as the default, but as the exception.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.6, color: "#a09f98", maxWidth: "680px" }}>
              <em>UI example:</em> A notification center connected to a Correction UI where supervisors can review, resolve, or override individual decisions.
            </p>
          </div>

          {/* 04 Governance */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0", marginBottom: "16px" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>04</span>
              <div>
                <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e", marginBottom: "4px" }}>Governance</p>
                <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#52634b", fontWeight: 600 }}>How do I adjust its behavior?</p>
              </div>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px", marginBottom: "12px" }}>
              The supervisor needs to control and continuously improve how the agent operates — adjusting rules, thresholds, and autonomy levels as the system matures and trust is established.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.6, color: "#a09f98", maxWidth: "680px" }}>
              <em>UI example:</em> A configuration interface for adjusting operating rules, confidence thresholds, permissions, and levels of autonomy.
            </p>
          </div>

          {/* HITL note */}
          <div style={{ padding: "48px 0", borderTop: "1px solid #d8d7d0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Notice that the human-in-the-loop experience doesn&apos;t disappear. It returns through the Correction UI whenever human intervention is necessary.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              HITL becomes the exception rather than the default experience.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              That is a meaningful shift. When human review is rare, it carries more weight — and the design must reflect that. The Correction UI isn&apos;t a checklist. It&apos;s a decision surface for a human judgment that actually matters.
            </p>
          </div>

          {/* From UX to SX */}
          <div style={{ padding: "48px 0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The implication</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              As UX designers, we&apos;ve spent decades studying how people perform tasks, identifying pain points, and designing more efficient workflows.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Perhaps it&apos;s time to start studying how people <em>supervise</em> — how they evaluate performance, manage exceptions, and improve the capabilities of their agents.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              AI is not just transforming how work gets done. It&apos;s transforming the role of the human in the work. And that opens up an entirely new set of design challenges.
            </p>
          </div>

          {/* Closing */}
          <div style={{ padding: "48px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 600, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e", marginBottom: "8px" }}>
              Welcome to Supervisor Experience.
            </p>
          </div>

        </div>

        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", marginTop: "40px" }}>Blog · {timeAgo(POST_DATE)} · David Lee</p>

      </div>
    </main>
  );
}

export default function BlogPost() {
  return (
    <Suspense>
      <BlogPostContent />
    </Suspense>
  );
}
