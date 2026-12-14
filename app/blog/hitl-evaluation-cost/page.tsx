"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";
import { timeAgo } from "@/lib/timeAgo";

const POST_DATE = "2026-12-10";

const questions: QA[] = [
  { q: "How did you first realize the evaluation cost was going to be a problem on your project?", a: "" },
  { q: "What made it so hard to estimate how long each evaluation would actually take?", a: "" },
  { q: "Why can't you just hire dedicated evaluators to take this off the domain experts' plates?", a: "" },
  { q: "At what point does human evaluation become the bottleneck that blocks automation entirely?", a: "" },
  { q: "What would you do differently in Phase 1 to set more realistic expectations?", a: "" },
  { q: "Is there a version of HITL that doesn't require this level of investment — or is that unavoidable?", a: "" },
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
          Why Human Evaluation Can Become a Bottleneck for Enterprise AI Adoption
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "40px", maxWidth: "620px" }}>
          We introduce AI agents to reduce human workload. But the people we&apos;re trying to free from work are often the only ones qualified to evaluate the AI.
        </p>

        {/* Hero image */}
        <div style={{ marginBottom: "56px" }}>
          <Image
            src="/blog-hitl-evaluation-hero.png"
            alt="I Thought AI Was Going to Reduce My Work — drowning in AI recommendations"
            width={1270}
            height={952}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        <div style={{ borderTop: "1px solid #d8d7d0" }}>

          {/* The setup */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              In one of my enterprise AI projects as an FDE PM, we planned to introduce AI recommendations with human-in-the-loop in Phase 1 and move toward full automation in Phase 2. The logic was sound: get humans to validate AI output, use that feedback to improve the model, then gradually reduce the human burden as confidence grew.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              What we underestimated was the cost of the evaluation itself.
            </p>
          </div>

          {/* The problem */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The problem</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Approving or dismissing a recommendation takes a single click. But making that decision could take anywhere from a few minutes to several hours — often requiring conversations with specialized field engineers, cross-referencing historical data, and applying years of domain knowledge that exists nowhere in writing.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Providing detailed feedback on <em>why</em> a recommendation was wrong — and how to improve it — required even more. We were asking already busy people to become AI trainers on top of their existing jobs.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              The click is free. The judgment behind it is not.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              In specialized enterprise environments, much of the knowledge is tribal. It lives in the heads of people with years of experience, not in databases or documents. You cannot automate that evaluation — and you cannot delegate it to someone cheaper.
            </p>
          </div>

          {/* Why UX matters here */}
          <div style={{ padding: "48px 0 32px" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Where UX fits in</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              Four Questions Before You Design the Approval Flow
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Before designing the recommendation and feedback experience, UX can play a critical role in surfacing the actual cost of evaluation. These are the questions worth answering first.
            </p>
          </div>

          {/* Q1 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>01</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>Who actually has the expertise to evaluate?</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Not everyone on the team can judge whether a recommendation is correct. Often the evaluator pool is much smaller than it appears on an org chart — and those people are already the most overloaded.
            </p>
          </div>

          {/* Q2 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>02</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>How do they determine whether a recommendation is correct?</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Map the actual decision process, not the ideal one. What information do they reach for? Who do they call? What would make them confident enough to approve without double-checking?
            </p>
          </div>

          {/* Q3 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>03</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>What information, collaboration, and time does each evaluation require?</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Put a number on it. Even a rough estimate — five minutes versus two hours — changes the feasibility conversation entirely. If evaluation averages forty-five minutes per recommendation and the system generates fifty recommendations per week, that is thirty-seven and a half hours of hidden work you just added to someone&apos;s calendar.
            </p>
          </div>

          {/* Q4 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0", marginBottom: "16px" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>04</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>How much additional work are we introducing into their daily responsibilities?</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              This is the adoption question in disguise. If the answer is "significant," you do not have an AI rollout plan — you have a change management problem that needs to be solved before the rollout begins.
            </p>
          </div>

          {/* Takeaway */}
          <div style={{ padding: "48px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The reframe</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Human evaluation needs to be treated as an upfront investment toward automation — not an afterthought. Getting stakeholder buy-in on the AI is not enough. You need explicit alignment with actual users, their teams, and their managers that dedicated evaluation time will be available before rollout.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              We spend enormous energy evaluating whether AI can generate accurate recommendations. We should spend at least as much time understanding whether humans can realistically evaluate them.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              Otherwise, the mechanism designed to reduce human workload ends up creating more of it.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              The challenge isn&apos;t making the approval process a single click. It&apos;s understanding the actual work behind that click — and designing for that reality instead of the one you assumed.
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
