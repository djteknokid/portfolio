"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";
import { timeAgo } from "@/lib/timeAgo";

const POST_DATE = "2026-09-15";

const questions: QA[] = [
  { q: "You went from UX to PM — what was the trigger?", a: "" },
  { q: "What's the most common mistake you see PMs make when working with UX?", a: "" },
  { q: "How do you decide when UX owns a decision vs. when Product owns it?", a: "" },
  { q: "You said polish is not progress — can you give a real example of when you had to ship something rough?", a: "" },
  { q: "How do you build psychological safety between PM and design early in a project?", a: "" },
  { q: "Now that AI lets PMs prototype quickly, how does that change the PM/UX dynamic?", a: "" },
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
          I Went From UX to PM. Now I See Where the Conflict Begins.
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "56px", maxWidth: "620px" }}>
          It comes down to 3 things — and #1 is that no one is clear about what UX owns vs. what Product owns.
        </p>

        <div style={{ borderTop: "1px solid #d8d7d0" }}>

          <div style={{ padding: "48px 0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>So far, I think a lot of it comes down to 3 things:</p>

            <div style={{ margin: "24px 0 32px" }}>
              {[
                "It's not clear enough what UX owns vs. what Product owns.",
                "We don't build the relationship and safe environment for conflict early enough.",
                "PM protects the KPI. UX protects the user. But the KPI often isn't talked about enough — sometimes it only exists in the PM's head.",
              ].map((item, i) => (
                <div key={i} style={{ padding: "14px 0", borderTop: "1px solid #d8d7d0", fontFamily: "var(--font-inter)", fontSize: "15px", lineHeight: 1.55, color: "#66675f", display: "flex", gap: "16px" }}>
                  <span style={{ color: "#a09f98", fontVariantNumeric: "tabular-nums", minWidth: "20px" }}>{i + 1}.</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 600, fontSize: "16px", color: "#20211e", marginBottom: "18px" }}>Starting with #1.</p>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>UX often says, &ldquo;It&apos;s frustrating that everyone thinks they can design.&rdquo;</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>Product often says, &ldquo;UX gets so sensitive when I comment on a design.&rdquo;</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              And this conflict is only going to increase now that AI allows PMs to create high-fidelity
              prototypes in a matter of hours.
            </p>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The problem isn&apos;t that everyone has an opinion about design. The problem is that we
              don&apos;t clearly separate <em>having an opinion</em> from <em>owning the decision</em>.
              When that&apos;s unclear, an opinion can easily feel like someone stepping into your territory.
            </p>

            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "40px 0", color: "#20211e" }}>
              &ldquo;Is this a UX decision or a Product decision?&rdquo;
            </blockquote>

            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              At first, I thought there must be a rule: PM decides WHAT. UX decides HOW. But every project
              is different. Every product is at a different stage. The line is never that clean.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              So instead of trying to define a perfect rule, I started asking one question constantly.
              I ask it with UX. I ask it with engineers when UX isn&apos;t in the room. I ask myself
              when I&apos;m writing a PRD or Jira ticket.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              It&apos;s less about getting the answer right every time and more about building the habit
              of asking. And UX sees that too. They know I&apos;m being mindful of their ownership.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Then we can challenge each other&apos;s thinking without challenging each other&apos;s roles.
              We&apos;re challenging the work, not each other. Like everything else, it takes practice.
            </p>
          </div>

          <div style={{ padding: "24px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.65, color: "#a09f98", fontStyle: "italic" }}>Next: Why I think you need to build the environment for conflict before the conflict happens.</p>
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
