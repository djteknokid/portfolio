"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";
import { timeAgo } from "@/lib/timeAgo";

const POST_DATE = "2026-12-14";

const questions: QA[] = [
  { q: "What was the reaction when you shared this analogy at SAP — did it land?", a: "" },
  { q: "How do you personally distinguish between tasks that are 'part of what you do' versus 'the purpose of what you do'?", a: "" },
  { q: "Job displacement is real — how do you hold that concern alongside the optimistic framing here?", a: "" },
  { q: "What would it look like for enterprise leadership to genuinely measure AI success by human potential unlocked?", a: "" },
  { q: "Is there work that should NOT be automated — even if it could be?", a: "" },
  { q: "What's the thing you'd spend your time on at work if AI gave you back ten hours a week?", a: "" },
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
          If AI Automates All My Household Chores, Will I Become a Less Valuable Father?
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "40px", maxWidth: "620px" }}>
          A question about fatherhood that reframes how we should think about AI and work.
        </p>

        {/* Hero image */}
        <div style={{ marginBottom: "56px" }}>
          <Image
            src="/blog-ai-father-hero.png"
            alt="If AI Automates All My Household Chores, Will I Become a Less Valuable Father?"
            width={1270}
            height={952}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        <div style={{ borderTop: "1px solid #d8d7d0" }}>

          {/* The question */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Someone recently raised a concern about SAP&apos;s vision of the autonomous enterprise — how automation could eliminate jobs. It&apos;s a fair concern. And it made me think about my role as a father.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Imagine if all my household chores were automated — dishes, laundry, cooking, cleaning, grocery shopping. Would my family no longer need me?
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              Quite the opposite.
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I&apos;d have more time to explore the world with my son — discover fascinating creatures in nature, go to Pokémon card shows, shoot basketball together. I&apos;d become an even better father by spending more time on what matters most.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Household chores are part of what I do as a father. But they are not the purpose of being a father.
            </p>
          </div>

          {/* The professional parallel */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The parallel</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "24px", maxWidth: "680px" }}>
              Why not apply the same perspective to our professional lives?
            </p>

            {[
              "That internal tool you've been wanting to build for your colleagues — but never had time.",
              "All that accumulated UX design debt sitting quietly in the backlog.",
              "The technical debt you've been meaning to address for two years.",
              "The user research you kept postponing because something more urgent always came up.",
              "Those innovative ideas that never made it past a sticky note.",
            ].map((item) => (
              <div key={item} style={{ display: "flex", gap: "16px", marginBottom: "16px", maxWidth: "680px" }}>
                <span style={{ color: "#52634b", fontFamily: "Georgia, serif", fontSize: "18px", lineHeight: 1.65, flexShrink: 0 }}>—</span>
                <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f" }}>{item}</p>
              </div>
            ))}

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginTop: "24px", maxWidth: "680px" }}>
              Imagine how much more value you could create if AI gave you that time back.
            </p>
          </div>

          {/* The harder question */}
          <div style={{ padding: "48px 0", borderBottom: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The harder question</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Of course, job displacement is a real concern. And that&apos;s where enterprise leadership matters most. The question isn&apos;t whether AI can automate — it&apos;s what we choose to do with the time it creates.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              Do we use AI to accomplish the same things with fewer people — or far greater things with the people we already have?
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Let&apos;s measure the success of AI not just by how much human work it eliminates, but by how much human potential it unlocks.
            </p>
          </div>

          {/* Closing */}
          <div style={{ padding: "48px 0" }}>
            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 600, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e", marginBottom: "8px" }}>
              Automate the tasks.
            </p>
            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 600, fontSize: "22px", letterSpacing: "-0.03em", color: "#20211e" }}>
              Elevate the humans.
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
