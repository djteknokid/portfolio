"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";
import { timeAgo } from "@/lib/timeAgo";

const POST_DATE = "2026-12-01";

const questions: QA[] = [
  { q: "What's the most common mistake you see enterprises make when starting an AI initiative?", a: "" },
  { q: "Why is data readiness so hard to see as a problem until it's too late?", a: "" },
  { q: "How do you sell leadership on Stage 1 when they came in expecting Stage 4?", a: "" },
  { q: "What does a good HITL loop actually look like in practice?", a: "" },
  { q: "How long does each stage realistically take, and what causes the most delays?", a: "" },
  { q: "You say 'sequence your ambition, don't lower it' — what does that mean operationally?", a: "" },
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
          Lessons from Building Enterprise AI for Fortune 500 Companies
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "56px", maxWidth: "620px" }}>
          Why AI transformations fail — and how to get them right.
        </p>

        <div style={{ borderTop: "1px solid #d8d7d0" }}>

          {/* Intro */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Businesses want to create value through AI, whether by solving age-old pain points or automating repetitive tasks. But through my experience building enterprise AI, I&apos;ve found that one of the biggest obstacles wasn&apos;t the technical capability of AI itself.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              It was the state of the underlying data.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Having decades of enterprise data doesn&apos;t mean having AI-ready data — data that is clean, consistent, and contextualized. Yet many organizations jump straight into automation, only to discover that their data isn&apos;t ready. Teams scramble, leadership loses patience, and the momentum fades.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              Why not use AI to solve the very data problems preventing AI transformation?
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Instead of treating data readiness as a prerequisite, make it the first stage of AI transformation itself.
            </p>
          </div>

          {/* Four stages heading */}
          <div style={{ padding: "48px 0 32px" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The framework</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              The Four Stages of AI Transformation
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Here are the four stages I propose teams consider before jumping straight into Stage 4.
            </p>
          </div>

          {/* Image */}
          <div style={{ marginBottom: "48px" }}>
            <Image
              src="/blog-ai-stages.png"
              alt="The Four AI Stages: Data Readiness (HITL), Data Readiness (Automation), Business Process (HITL), Business Process (Automation)"
              width={1080}
              height={1080}
              style={{ width: "100%", height: "auto", display: "block" }}
            />
          </div>

          {/* Stage 1 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>Stage 1</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>Data Readiness — AI + Human</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Identify data gaps and inconsistencies. Use AI to recommend corrections, have humans validate them, and learn from their decisions. The goal here is not automation — it&apos;s calibration. You&apos;re building the feedback loop that makes automation possible later.
            </p>
          </div>

          {/* Stage 2 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>Stage 2</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>Data Readiness — Automation</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Leverage the learnings from Stage 1 to automate routine data corrections and continuously maintain AI-ready data. By the end of this stage, you&apos;ve built something most enterprises don&apos;t have: a living data foundation that improves over time.
            </p>
          </div>

          {/* Stage 3 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>Stage 3</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>Business Process — AI + Human</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Now that the data is ready, tackle the business problems you originally wanted to solve. Use AI to generate recommendations, have humans validate decisions, and establish another learning loop. This is where the original business case starts to materialize.
            </p>
          </div>

          {/* Stage 4 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0", marginBottom: "16px" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>Stage 4</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>Business Process — Automation</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Leverage the learnings from Stage 3 to automate routine business decisions and execution. Humans focus on exceptions and higher-value work. This is what everyone wanted from day one — and now you can actually deliver it.
            </p>
          </div>

          {/* Closing */}
          <div style={{ padding: "48px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The right planning and patience</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Even when moving fast, each stage could take two to three months. But automating one of the most painful, recurring business processes within a year? That&apos;s a huge win at the enterprise level.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Better yet, by completing Stage 2 you&apos;ve already established an AI-ready data foundation that can accelerate the development of other AI agents.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              Your first AI agent might take a year, but its foundation can accelerate the next ten.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Successful AI transformation requires two things: the right planning and the patience to execute it.
            </p>
            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 600, fontSize: "18px", color: "#20211e", marginTop: "24px" }}>
              Don&apos;t lower your ambition. Sequence it.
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
