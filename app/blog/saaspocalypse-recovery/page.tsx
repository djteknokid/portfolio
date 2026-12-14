"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";
import { timeAgo } from "@/lib/timeAgo";

const POST_DATE = "2026-12-07";

const questions: QA[] = [
  { q: "What made the SaaSpocalypse moment different from previous enterprise software disruptions?", a: "" },
  { q: "Why did the in-house AI wave stall so quickly after vibe coding made building cheap?", a: "" },
  { q: "How do you help leadership distinguish between an AI strategy and an AI experiment?", a: "" },
  { q: "What does it actually look like when enterprise data isn't AI-ready — can you give a concrete example?", a: "" },
  { q: "Why do org silos kill AI initiatives more than technical problems do?", a: "" },
  { q: "What's the most surprising thing you've learned building AI agents inside large enterprises?", a: "" },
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
          From SaaSpocalypse to Recovery: What Happened to the Vibe Coding Revolution?
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "40px", maxWidth: "620px" }}>
          Lessons from building enterprise AI agents as an FDE Product Manager at SAP.
        </p>

        {/* Hero image */}
        <div style={{ marginBottom: "56px" }}>
          <Image
            src="/blog-saaspocalypse-hero.png"
            alt="The SaaSpocalypse: Why It Happened and Why SaaS Is Making a Comeback"
            width={1270}
            height={952}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        <div style={{ borderTop: "1px solid #d8d7d0" }}>

          {/* The drop */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The SaaSpocalypse</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              In early 2025, enterprise software stocks collapsed. SAP, Workday, Atlassian, Salesforce — all down sharply. Over a trillion dollars in market cap wiped out in a matter of weeks. The narrative was blunt: vibe coding had arrived, AI could build software for pennies, and the era of paying $200/seat for a SaaS product was over.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              For a moment, it really did feel like the floor had dropped out.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              A trillion dollars gone. Then, quietly, it came back.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              By late 2025, those same stocks had recovered — most of them past their previous highs. SAP hit record revenue. Workday reaccelerated. What happened?
            </p>
          </div>

          {/* The recovery */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The recovery</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The vibe coding revolution was real. Building software got dramatically cheaper. But the assumption underneath the SaaSpocalypse narrative was wrong: that the hard part of enterprise software was writing the code.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              It was never the code. It was the data model, the integrations, the compliance layer, the change management, the fifteen years of institutional logic baked into the system. That doesn&apos;t get cheaper when Claude can write a React component in thirty seconds.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Enterprises didn&apos;t stop paying for SAP because they could suddenly build it themselves. They stayed because switching costs are astronomical and the actual value is in the data network — not the UI on top of it.
            </p>
          </div>

          {/* Three reasons */}
          <div style={{ padding: "48px 0 32px" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What actually stalled</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              Three Reasons In-House AI Initiatives Stalled
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              In the wake of the SaaSpocalypse, every enterprise launched an AI initiative. Most of them quietly died within six months. Here&apos;s what I saw from the inside.
            </p>
          </div>

          {/* Reason 1 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>01</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>The data wasn&apos;t AI-ready</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Vibe coding made the interface cheap to build. It did nothing for the data underneath. Enterprise data is decades of inconsistency, duplicate records, missing fields, and system-specific schemas that were never meant to talk to each other. You can generate a beautiful UI in an afternoon. You cannot generate clean data.
            </p>
          </div>

          {/* Reason 2 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>02</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>The workflows weren&apos;t defined</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              AI agents automate workflows. But most enterprise teams couldn&apos;t articulate their workflows clearly enough to automate them. The process lived in people&apos;s heads — in the workarounds, the tribal knowledge, the email threads that never made it into the system. You can&apos;t automate what you can&apos;t define.
            </p>
          </div>

          {/* Reason 3 */}
          <div style={{ padding: "32px 0", borderTop: "1px solid #d8d7d0", marginBottom: "16px" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "baseline", marginBottom: "12px" }}>
              <span style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", fontWeight: 600, minWidth: "60px" }}>03</span>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>The org wasn&apos;t aligned</p>
            </div>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Building the AI was the easy part. Getting IT, finance, operations, legal, and procurement to agree on what it should do — and who owns it when it goes wrong — was the hard part. Most AI initiatives died in the committee, not the codebase.
            </p>
          </div>

          {/* Personal take */}
          <div style={{ padding: "48px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>From the inside</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I spent the last two years building AI agents for SAP enterprise clients as an FDE Product Manager. We worked with energy utilities, mining companies, pharmaceutical firms — the kinds of organizations where a single workflow touches hundreds of people and years of accumulated process.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              In every engagement, the AI was the fastest thing we built. The slowest was always the same: getting the right people in a room, agreeing on what the agent should decide versus escalate, and figuring out whose job it was to maintain it after we left.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Building is easy. Figuring out why and what to build is harder. Getting everyone aligned to move forward together is the hardest.
            </p>
          </div>

          {/* Closing */}
          <div style={{ padding: "48px 0", borderTop: "1px solid #d8d7d0" }}>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "0 0 40px", color: "#20211e" }}>
              The cost of building software is collapsing. The complexity of running an enterprise is not.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The SaaSpocalypse was a prediction about tools. It missed that enterprise software is not primarily a tools problem. It&apos;s a coordination problem, a data problem, a trust problem. Those don&apos;t get cheaper when the code gets cheaper.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              The recovery happened because the market figured this out. The vibe coding revolution was real — it just solved a different problem than the one people thought it would.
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
