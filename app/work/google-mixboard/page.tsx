"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import InterviewDrawer, { type QA } from "@/components/InterviewDrawer";

const questions: QA[] = [
  { q: "What was Mixboard and what problem was it trying to solve?", a: "" },
  { q: "What was your specific role — and how did UXD and UX Engineering overlap on this project?", a: "" },
  { q: "How did you approach functional prototyping for a canvas-based AI tool? What fidelity and what tools?", a: "" },
  { q: "How did you identify the real use cases? What did users tell you that surprised you?", a: "" },
  { q: "Walk me through how you prioritized features. What framework did you use and who did you align with?", a: "" },
  { q: "What micro-interactions did you test and what did you learn from them?", a: "" },
  { q: "The 'tangible export' idea — where did that come from and how did you validate it?", a: "" },
  { q: "What's the difference between designing for a canvas UI vs. a form-based UI? What constraints did the canvas create?", a: "" },
  { q: "Mixboard shut down in September 2026. How do you think about work you did on a product that no longer exists?", a: "" },
  { q: "What did Google take forward from this experiment into other products?", a: "" },
  { q: "What would you have built next if the experiment had continued?", a: "" },
];

function MixboardContent() {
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
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "16px" }}>Past Projects · Google Labs</p>

        {/* Title */}
        <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(36px, 5vw, 60px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "20px" }}>
          Mixboard
        </h1>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", marginBottom: "8px" }}>
          An experimental AI visual concepting canvas from Google Labs.
        </p>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", color: "#a09f98", marginBottom: "64px" }}>UX Designer &amp; UX Engineer · Sep 2025 – Sep 2026</p>

        <div style={{ borderTop: "1px solid #d8d7d0" }}>

          {/* --- What it was --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What it was</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Mixboard was an experimental AI-powered visual concepting tool from Google Labs. The idea
              was simple in premise and genuinely hard in execution: give people a free-form canvas where
              they could combine text prompts, uploaded photos, and AI-generated images to explore ideas
              visually — without templates, without rigid structure, without having to know exactly what
              they wanted before they started.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              It ran as a Google Labs experiment from September 2025 until it was shut down in September
              2026. The image generation engine was Nano Banana and Nano Banana Pro. The goal wasn&apos;t
              to be a production tool. It was to find out whether people could actually think visually
              with AI — and what that required.
            </p>
          </div>

          {/* --- My role --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>My role</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I was the UX Designer and UX Engineer on the team. That combination mattered here more than
              it usually does. Mixboard wasn&apos;t a product you could fully spec in Figma and hand off.
              The interactions were too dynamic — canvas manipulation, real-time AI generation, drag
              behavior, selection states — and the only way to understand whether something worked was to
              build it and put it in front of users.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              My job covered four things: building functional prototypes for user testing, identifying and
              prioritizing the real use cases, testing micro-interactions at a level of fidelity that
              static mocks couldn&apos;t capture, and designing the export layer — the path from canvas
              exploration to something tangible a user could take away and use.
            </p>
          </div>

          {/* --- Finding the real use cases --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Finding the real use cases</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              Three patterns that weren&apos;t in the brief.
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The original hypothesis was broad: people want a visual brainstorming tool. That turned out
              to be true in the aggregate and almost useless for design decisions. What mattered was which
              people, doing what, with what expectation of output.
            </p>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 32px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              The arrangement itself was the thinking.
            </blockquote>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Spatial decision-making</strong> — users weren&apos;t generating images to admire them, they were arranging them to make
              decisions. Home decor, room layouts, event setups: the canvas became a low-stakes testing
              ground for real choices.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Brand and product concepting</strong> — designers and founders using the canvas to rapidly generate and compare visual directions
              before committing to anything. The speed of generation was the value.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              <strong style={{ color: "#20211e", fontWeight: 600 }}>Deck preparation</strong> — users were building mood boards not as the final artifact but as the
              source material for a presentation or brief. That discovery shaped the export work directly.
            </p>
          </div>

          {/* --- Functional prototyping --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Functional prototyping</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Most of my prototyping work for user testing required the canvas to actually work — not
              as a simulation, but as a functional surface. Users needed to drag items, generate images,
              see real AI output, and interact with real states. A Figma prototype would have broken the
              test within the first minute.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I built the test environments as working code — interactive canvas implementations with
              live generation hooks — specifically scoped to the interactions under test. That meant I
              could isolate variables properly: test one interaction pattern at a time, observe real
              confusion points, and distinguish between UI friction and concept confusion.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              The gap between a prototype that feels right and one that feels like a prototype is almost
              always in the micro-interactions. The spring on a drag release. The delay before a generated
              image appears. The way a selection state clears when you click away. These are invisible
              when you describe them and immediately felt when they&apos;re wrong.
            </p>
          </div>

          {/* --- Micro-interactions --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Micro-interactions</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The hardest thing we tested was generation in context — what happens when a user asks the
              AI to generate something relative to what&apos;s already on the canvas. The position of the
              generated result, its default size, how it related visually to what triggered it — these
              were all load-bearing. Put it in the wrong place and users didn&apos;t understand it was
              related. Put it on top of existing items and they felt like the canvas was out of control.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              We also tested selection and multi-select behavior extensively. Canvas tools have decades
              of learned conventions — marquee selection, click-to-select, group behavior — and users
              arrived with those expectations. AI-specific actions had to feel native, not bolted on.
            </p>
          </div>

          {/* --- Feature prioritization --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>Prioritization</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Prioritization on a Labs experiment is different from a roadmap on a live product. The
              question isn&apos;t just &ldquo;what does the user want?&rdquo; — it&apos;s &ldquo;what do
              we need to learn, and what&apos;s the cheapest way to learn it?&rdquo;
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              I maintained three buckets: things that unlocked core use cases, things that tested specific
              hypotheses, and things that improved polish. The discipline was keeping the second bucket
              honest — not letting hypothesis-testing features become scope creep dressed up as research.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              Image editing features were high on the initial list because they were technically
              impressive. I argued for deferring them until we understood whether users had a concepting
              workflow at all. We tested the core canvas first. The editing features came later.
            </p>
          </div>

          {/* --- Export --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>The export problem</p>
            <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "24px" }}>
              From canvas to something real.
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The discovery that users were building toward presentations and briefs created a design
              problem that the canvas wasn&apos;t originally set up to solve. How do you get from a
              free-form board to a structured artifact?
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              The wrong answer was a full layout tool. That would have turned Mixboard into a different
              product. The right answer was a lightweight export layer that preserved the canvas as the
              primary artifact.
            </p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              I designed an export flow that let users select items, organize them into a simple grid or
              sequence, add brief text annotations, and export as a PDF or image sheet. The key constraint:
              the export couldn&apos;t require the user to leave the canvas mental model.
            </p>
          </div>

          {/* --- Closing --- */}
          <div style={{ padding: "56px 0", borderTop: "1px solid #d8d7d0" }}>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "12px" }}>What I carry forward</p>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", marginBottom: "18px", maxWidth: "680px" }}>
              Mixboard ended on September 28, 2026. A shuttered experiment is not failed work. The
              question for a Labs project was never whether it became a product — it was whether it
              generated signal. Mixboard generated real signal about how people use AI for visual thinking.
            </p>
            <blockquote style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 32px)", lineHeight: 1.2, letterSpacing: "-0.03em", borderLeft: "2px solid #52634b", paddingLeft: "24px", margin: "32px 0", color: "#20211e" }}>
              A canvas has no default reading order, no imposed structure, no convention for what &ldquo;right&rdquo; looks like.
            </blockquote>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
              That constraint forced a level of intentionality about every interaction state that I carry
              into every product now.
            </p>
          </div>

        </div>

        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#a09f98", marginTop: "16px" }}>Google Labs · 2025–2026 · David Lee, UXD &amp; UX Engineer</p>

      </div>
    </main>
  );
}

export default function MixboardCaseStudy() {
  return (
    <Suspense>
      <MixboardContent />
    </Suspense>
  );
}
