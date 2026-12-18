"use client";

import { useState } from "react";
import Image from "next/image";
import { timeAgo } from "@/lib/timeAgo";

const tags = ["All", "Blog", "Past Projects", "Side Projects", "Creatives"];

type Entry = {
  title: string;
  date: string;
  tag: string;
  description: string;
  href: string;
  body: string;
};

const entries: Entry[] = [
  {
    title: "When AI Agents Do Everything for You, It's No Longer User Experience. It's Supervisor Experience.",
    date: "2026-12-14",
    tag: "Blog",
    description: "When AI becomes autonomous, the role of the human fundamentally changes. Meet Supervisor Experience (SX) — four design components for overseeing agents that work on your behalf.",
    href: "/blog/supervisor-experience",
    body: "",
  },
  {
    title: "If AI Automates All My Household Chores, Will I Become a Less Valuable Father?",
    date: "2026-12-14",
    tag: "Blog",
    description: "A question about fatherhood that reframes how we should think about AI and work. Automate the tasks. Elevate the humans.",
    href: "/blog/ai-father-automation",
    body: "",
  },
  {
    title: "Why Human Evaluation Can Become a Bottleneck for Enterprise AI Adoption",
    date: "2026-12-10",
    tag: "Blog",
    description: "We introduce AI agents to reduce human workload. But the people we're trying to free from work are often the only ones qualified to evaluate the AI.",
    href: "/blog/hitl-evaluation-cost",
    body: "",
  },
  {
    title: "From SaaSpocalypse to Recovery: What Happened to the Vibe Coding Revolution?",
    date: "2026-12-07",
    tag: "Blog",
    description: "Lessons from building enterprise AI agents as an FDE Product Manager at SAP. Building is easy. Figuring out why and what to build is harder.",
    href: "/blog/saaspocalypse-recovery",
    body: "",
  },
  {
    title: "Lessons from Building Enterprise AI for Fortune 500 Companies",
    date: "2026-12-01",
    tag: "Blog",
    description: "Why AI transformations fail — and how to get them right. The obstacle isn't the technology. It's the data.",
    href: "/blog/enterprise-ai-transformation",
    body: "",
  },
  {
    title: "I Went From UX to PM. Now I See Where the Conflict Begins.",
    date: "2026-09-15",
    tag: "Blog",
    description: "It comes down to 3 things — and #1 is that no one is clear about what UX owns vs. what Product owns.",
    href: "/blog/ux-to-pm-conflict",
    body: "",
  },
  {
    title: "From UX to PM: what I had to unlearn",
    date: "2026-08-01",
    tag: "Blog",
    description: "Shipping is not a design problem. It took me two years to really believe that.",
    href: "#",
    body: `When I was a UX designer, I thought the job was to make the right thing. As a PM, I learned the job is to make the right thing ship.

Those sound similar. They aren't.

Design is about quality of the solution. PM is about quality of the decision — when to build, what to cut, what to delay, and how to get a team aligned around something none of them fully agree on.

The hardest thing to unlearn: that polish is progress. Sometimes a rougher thing that ships beats a perfect thing that doesn't. That took me longer than I'd like to admit.

What I kept from UX: the instinct to ask "what is the user actually trying to do here?" That question is just as useful in a roadmap review as in a design crit.`,
  },
  {
    title: "Mixboard · Google Labs",
    date: "2025–2026",
    tag: "Past Projects",
    description: "UXD & UX Engineer on Google's experimental AI visual concepting canvas. Shipped Sep 2025, closed Sep 2026.",
    href: "/work/google-mixboard",
    body: "",
  },
  {
    title: "Grid Interconnection Intelligence · PG&E",
    date: "2025–2026",
    tag: "Past Projects",
    description: "AI agent platform to manage the full lifecycle of energy interconnection for one of California's largest utilities.",
    href: "/work/pge-grid-interconnection",
    body: `PG&E serves 16 million Californians and sits at the center of the nation's most ambitious clean energy transition. Their interconnection process — getting solar farms, battery storage, and EV charging projects connected to the grid — was taking up to 5 years. A California executive order mandated cutting that in half.

The brief: build an AI agent platform that coordinates the full interconnection lifecycle, from application intake through engineering studies, cost estimation, construction monitoring, and regulatory compliance.

The core problem wasn't any single step. It was the gaps between steps — where automation ended and humans had to manually bridge fragmented systems. We designed a coordination layer that preserved end-to-end flow, keeping agents accountable to each other and to the humans approving their outputs.

Six agents, one platform: Intake validation, Study path orchestration, Cost estimation, Execution monitoring, Settlement and financial true-up, and Regulatory compliance.

The hardest constraint: every AI recommendation needed a full audit trail. PG&E's regulatory exposure meant they couldn't deploy anything that couldn't explain itself. We built auditability into the architecture from day one — not as a feature, but as a foundation.

Outcome: a production-ready prototype that PG&E could demonstrate to regulators, with 188 business requirements reduced to 52 AI-addressable capabilities mapped across the platform.`,
  },
  {
    title: "Overdue Collection Agent · Bayer",
    date: "2026",
    tag: "Past Projects",
    description: "AI agent that surfaces and resolves overdue receivables for one of the world's largest life science companies.",
    href: "#",
    body: `Bayer's finance teams were managing overdue collections across hundreds of accounts — manually triaging aging reports, writing follow-up emails, and tracking responses in spreadsheets.

The brief: build an AI agent that takes the routine work out of collections without removing human judgment from the sensitive ones.

The agent monitors aging balances, drafts context-aware outreach, and escalates accounts based on risk signals — payment history, account relationship, dispute flags. Finance teams review and approve before anything sends.

The key design decision: the agent never acts autonomously on high-value or relationship-critical accounts. It earns trust by being right on the easy ones first.

Outcome: significant reduction in time spent on routine follow-ups, faster resolution on aging accounts, and a workflow that finance teams actually adopted.`,
  },
  {
    title: "Tasklist Management Agent · Rio Tinto",
    date: "2026",
    tag: "Past Projects",
    description: "AI agent that detects variance in SAP maintenance task lists and surfaces actionable recommendations for planners at Rio Tinto's Yarwun alumina refinery.",
    href: "/work/rio-tinto-tasklist-agent",
    body: "",
  },
  {
    title: "FDE AI Agent Platform",
    date: "2025–2026",
    tag: "Past Projects",
    description: "Built AI agents for enterprise workflows at SAP that generate measurable revenue.",
    href: "#",
    body: `The FDE (Field Design Engagement) AI Agent Platform is a system I helped conceive and ship at SAP — a set of AI agents deployed directly into enterprise client workflows.

These aren't internal tools or prototypes. They run in production for real clients, handling tasks that previously required manual intervention across complex enterprise systems.

The core challenge: enterprise clients have unique data models, compliance requirements, and user behaviors. Generic AI doesn't cut it. We built a framework that lets us configure and deploy context-aware agents quickly, without rebuilding from scratch each time.

Outcome: measurable time savings for end users, and a new commercial model for SAP that ties AI value directly to client outcomes.`,
  },
  {
    title: "This site",
    date: "2026-09-01",
    tag: "Side Projects",
    description: "A personal space built with Next.js. Slowly becoming something.",
    href: "#",
    body: `Built with Next.js 16, Tailwind v4, and Geist font. Designed to feel like a notepad — light, personal, without the polish of a product portfolio.

The idea: one feed, everything in one place, filtered by tag. No separate sections that feel like different websites stitched together.

Started as a blank page. Still figuring out what it wants to be.`,
  },
  {
    title: "Video Tools",
    date: "2026-11-01",
    tag: "My Apps",
    description: "Two browser-based tools: mark in/out points on a local video to export clips, or merge multiple video files into one. No uploads, no accounts.",
    href: "/video-tools",
    body: "",
  },
  {
    title: "IQPacks",
    date: "2026-10-01",
    tag: "My Apps",
    description: "An iOS flashcard app for kids — AI-generated learning packs on topics they actually care about. Built with SwiftUI.",
    href: "#",
    body: "",
  },
  {
    title: "AI Basketball Coach",
    date: "2026-08-01",
    tag: "My Apps",
    description: "An AI coaching assistant for youth basketball — roster management, practice planning, and game tracking.",
    href: "#",
    body: "",
  },
  {
    title: "Summer 2026",
    date: "2026-06-01",
    tag: "My Apps",
    description: "A travel site for a summer trip through Japan and a Pacific cruise. Built as a live itinerary with weather and city guides.",
    href: "#",
    body: "",
  },
  {
    title: "The Future of Design — Figma → Vibe Coding → Agentic Engineering",
    date: "May 2026 · Seoul",
    tag: "Publications",
    description: "Talk given at the Korean Designers Conference 2026.",
    href: "/talks/korean-designers-2026",
    body: `A talk I gave at the Korean Designers Conference in Seoul, May 2026.

The premise: the design tool stack is collapsing. Figma is no longer just a canvas — it's a prompt interface. Vibe coding is turning design intent directly into running code. And agentic engineering is the next step: systems that don't just generate UI, but understand context and make decisions.

For designers, this is either terrifying or exciting depending on where you're standing. My argument: the ones who understand both the design and the engineering surface will have more leverage than ever — not less.

The session ran 45 minutes with Q&A. Full slide deck and recording available on the talks page.`,
  },
];

const tagColors: Record<string, string> = {
  Blog: "bg-[#1a2235] text-white",
  "Past Projects": "bg-[#1a2235]/15 text-[#1a2235]",
  "Side Projects": "bg-[#1a2235]/8 text-[#1a2235]/70",
  Publications: "bg-[#1a2235]/12 text-[#1a2235]/70",
};

const blogHero: Record<string, string> = {
  "/blog/supervisor-experience": "/blog-supervisor-experience-hero.png",
  "/blog/ai-father-automation": "/blog-ai-father-hero.png",
  "/blog/hitl-evaluation-cost": "/blog-hitl-evaluation-hero.png",
  "/blog/saaspocalypse-recovery": "/blog-saaspocalypse-hero.png",
  "/blog/enterprise-ai-transformation": "/blog-enterprise-ai-hero.png",
};


const navItems = [
  { label: "Blog", emoji: "✍️" },
  { label: "Past Projects", emoji: "🏗️" },
  { label: "Side Projects", emoji: "🔧" },
  { label: "Creatives", emoji: "🎨" },
];

type Origin = { active: string | null; view: "home" | "about" };

export default function Home() {
  const [active, setActive] = useState<string | null>(null);
  const [view, setView] = useState<"home" | "about">("home");
  const [selected, setSelected] = useState<Entry | null>(null);
  const [iframeSrc, setIframeSrc] = useState<string | null>(null);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [leftOpen, setLeftOpen] = useState(false);
  const filtered = active ? entries.filter((e) => e.tag === active) : entries;

  function openEntry(e: Entry) {
    setOrigin({ active, view });
    if (e.href && e.href !== "#") {
      const src = e.href.includes("?") ? `${e.href}&iframe=1` : `${e.href}?iframe=1`;
      setIframeSrc(src);
    } else {
      setSelected(e);
    }
  }

  function goBack() {
    setIframeSrc(null);
    setSelected(null);
    if (origin) {
      setActive(origin.active);
      setView(origin.view);
      setOrigin(null);
    }
  }

  return (
    <main className="h-screen bg-[#f0f1f3] text-[#1a2235] flex overflow-hidden">

      {/* LEFT — resume panel, only visible on About Me */}
      <div className={`${leftOpen ? "lg:flex lg:w-[30%]" : "lg:w-0"} hidden flex-col overflow-y-auto relative transition-all duration-300 overflow-hidden bg-white`}>

        {/* Card content */}
        <div className="px-10 py-10 flex flex-col justify-between min-h-full">
          <div>
            {/* Name + headline */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold tracking-tight text-[#1a2235] leading-none mb-1">
                David Lee
              </h1>
              <p className="text-[13px] font-medium text-[#1a2235]/50 mb-4">Principal AI Product Manager</p>
              <p className="text-[15px] font-bold text-[#1a2235] leading-snug mb-2">
                AI is accelerating how we build. My strength is accelerating how we determine what to build.
              </p>
              <p className="text-[13px] text-[#1a2235]/55 leading-relaxed">
                Exploring, building and growing AI products across consumer and enterprise markets.
              </p>
            </div>

            {/* Work history */}
            <div className="flex flex-col gap-5 mb-8">

              {/* SAP */}
              <div>
                <div className="flex gap-3 items-start mb-2">
                  <div className="shrink-0 w-9 h-9 rounded overflow-hidden">
                    <svg viewBox="0 0 190 90" width="36" height="36" xmlns="http://www.w3.org/2000/svg">
                      <defs><linearGradient id="sapGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#00ADEF"/><stop offset="100%" stopColor="#0070C0"/></linearGradient></defs>
                      <rect width="190" height="90" fill="url(#sapGrad)"/>
                      <polygon points="130,0 190,0 190,90" fill="white" opacity="0.9"/>
                      <text x="12" y="72" fontSize="72" fontWeight="bold" fontFamily="Arial, sans-serif" fill="white">SAP</text>
                    </svg>
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">SAP</p>
                    <p className="text-[12px] text-[#1a2235]/50">Full-time · 1 yr 7 mos</p>
                  </div>
                </div>
                {/* Sub-roles with dot + line */}
                <div className="ml-[48px] flex flex-col">
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#1a2235]/30 mt-1 shrink-0" />
                      <div className="w-px flex-1 bg-[#1a2235]/15 mt-1" />
                    </div>
                    <div className="pb-4">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">Principal AI Product Manager - FDE</p>
                        <span className="text-[11px] text-[#1a2235]/50 border border-[#1a2235]/20 px-2 py-0.5 rounded shrink-0">Present</span>
                      </div>
                      <p className="text-[12px] text-[#1a2235]/50 mt-0.5">May 2026 - Present · 7 mos</p>
                      <p className="text-[12px] text-[#1a2235]/60 mt-1">Made a transition from FDE product designer to FDE product manager.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#1a2235]/30 mt-1 shrink-0" />
                    </div>
                    <div className="pb-2">
                      <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">Principal AI Product Designer - FDE</p>
                      <p className="text-[12px] text-[#1a2235]/50 mt-0.5">May 2025 - May 2026 · 1 yr 1 mo</p>
                      <p className="text-[12px] text-[#1a2235]/50">San Francisco Bay Area</p>
                      <p className="text-[12px] text-[#1a2235]/60 mt-1">· Supporting FDE clients</p>
                      <p className="text-[12px] text-[#1a2235]/60">· Built FDE Build Kit that runs on Claude code using skills and agent harnessing…</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#1a2235]/8" />

              {/* Google */}
              <div className="flex gap-3 items-start">
                <div className="shrink-0 w-9 h-9 rounded-lg bg-white border border-[#1a2235]/10 flex items-center justify-center overflow-hidden">
                  <svg viewBox="0 0 48 48" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                    <path fill="none" d="M0 0h48v48H0z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">AI UX Engineer @ Google Ai Labs</p>
                  <p className="text-[12px] text-[#1a2235]/50">Google</p>
                  <p className="text-[12px] text-[#1a2235]/50">Oct 2024 - May 2025 · 8 mos</p>
                  <p className="text-[12px] text-[#1a2235]/50">San Francisco Bay Area</p>
                  <p className="text-[12px] text-[#1a2235]/60 mt-1">· Worked on Mixboard (Global Launch) → automated early visual exploration so creatives could focus on direction…</p>
                </div>
              </div>

              <div className="border-t border-[#1a2235]/8" />

              {/* Ceeya */}
              <div className="flex gap-3 items-start">
                <div className="shrink-0 w-9 h-9 rounded bg-[#1a2235] flex items-center justify-center">
                  <span className="text-white text-[11px] font-bold">C</span>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">Head of Design &amp; CoFounder</p>
                  <p className="text-[12px] text-[#1a2235]/50">Ceeya Inc.</p>
                  <p className="text-[12px] text-[#1a2235]/50">Jan 2021 - Jan 2024 · 3 yrs 1 mo</p>
                  <p className="text-[12px] text-[#1a2235]/60 mt-1">· Led design efforts for platform serving 5,000+ solopreneurs, resulting in $1M+ revenue</p>
                  <p className="text-[12px] text-[#1a2235]/60">· Secured $1M Seed Funding and achieved 4th ranking on Product Hunt, Top 200 on TechCrunch</p>
                </div>
              </div>

              <div className="border-t border-[#1a2235]/8" />

              {/* Google (earlier roles) */}
              <div>
                <div className="flex gap-3 items-start mb-2">
                  <div className="shrink-0 w-9 h-9 rounded-lg bg-white border border-[#1a2235]/10 flex items-center justify-center overflow-hidden">
                    <svg viewBox="0 0 48 48" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                      <path fill="none" d="M0 0h48v48H0z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">Google</p>
                    <p className="text-[12px] text-[#1a2235]/50">3 yrs 8 mos</p>
                  </div>
                </div>
                <div className="ml-[48px] flex flex-col">
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#1a2235]/30 mt-1 shrink-0" />
                      <div className="w-px flex-1 bg-[#1a2235]/15 mt-1" />
                    </div>
                    <div className="pb-4">
                      <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">NBU - Future of Jobs</p>
                      <p className="text-[12px] text-[#1a2235]/50 mt-0.5">May 2019 - Jan 2021 · 1 yr 9 mos</p>
                      <p className="text-[12px] text-[#1a2235]/50">SF &amp; India</p>
                      <p className="text-[12px] text-[#1a2235]/60 mt-1">How might we help the NBU markets with the Google technologies?</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#1a2235]/30 mt-1 shrink-0" />
                    </div>
                    <div className="pb-2">
                      <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">UX Design - Google Support</p>
                      <p className="text-[12px] text-[#1a2235]/50 mt-0.5">Jun 2017 - May 2019 · 2 yrs</p>
                      <p className="text-[12px] text-[#1a2235]/60 mt-1">How might we solve the customer&apos;s frustrations with the Google technologies?</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#1a2235]/8" />

              {/* Techstars */}
              <div className="flex gap-3 items-start">
                <div className="shrink-0 w-9 h-9 rounded bg-black flex items-center justify-center overflow-hidden">
                  <span className="text-white text-[9px] font-bold tracking-tight">techstars.</span>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">Design Mentor</p>
                  <p className="text-[12px] text-[#1a2235]/50">Techstars · Seasonal</p>
                  <p className="text-[12px] text-[#1a2235]/50">Mar 2024 - May 2026 · 2 yrs 3 mos</p>
                  <p className="text-[12px] text-[#1a2235]/50">San Francisco, California, United States · On-site</p>
                  <p className="text-[12px] text-[#1a2235]/60 mt-1">· Mentoring 4 AI Techstars startups monthly goal setting and check up meetings to improve UX KPI and set design standards….</p>
                </div>
              </div>

              <div className="border-t border-[#1a2235]/8" />

              {/* Rabbit VC */}
              <div className="flex gap-3 items-start">
                <div className="shrink-0 w-9 h-9 rounded bg-[#f0f1f3] border border-[#1a2235]/10 flex items-center justify-center">
                  <span className="text-[10px] text-[#1a2235]/40 font-medium">RVC</span>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#1a2235] leading-tight">Design Partner</p>
                  <p className="text-[12px] text-[#1a2235]/50">Rabbit VC · Seasonal</p>
                  <p className="text-[12px] text-[#1a2235]/50">Mar 2024 - Mar 2025 · 1 yr 1 mo</p>
                  <p className="text-[12px] text-[#1a2235]/50">Los Angeles Metropolitan Area · Remote</p>
                </div>
              </div>

            </div>

            {/* Innovation lens section */}
            <div className="mt-8 mb-8">
              <p className="text-[13px] font-semibold text-[#1a2235] mb-4">Your career through the lens of innovation</p>

              {/* Timeline items */}
              <div className="flex flex-col">
                {[
                  { icon: "○", label: "Google NBU", type: "Opportunity-driven innovation", desc: "Discovering unmet human needs and new product opportunities." },
                  { icon: "⚗", label: "Ceeya", type: "Founder-driven innovation", desc: "Building an AI-powered platform from scratch, validating market demand, exploring monetization, and growing a business around the needs of solopreneurs." },
                  { icon: "⬡", label: "Google AI Labs", type: "Technology-driven innovation", desc: "Exploring emerging AI capabilities and turning them into new product experiences." },
                  { icon: "◆", label: "SAP FDE", type: "Customer-driven innovation", desc: "Building and validating new AI products with real enterprise customers." },
                  { icon: "◎", label: "Next chapter", type: "0-to-1 AI Product Leadership", desc: "Combining technological possibilities, human needs, entrepreneurial thinking, and commercial value." },
                ].map((item, i, arr) => (
                  <div key={item.label} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-7 h-7 rounded-full border border-[#1a2235]/15 bg-[#f0f1f3] flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[10px] text-[#1a2235]/50">{item.icon}</span>
                      </div>
                      {i < arr.length - 1 && <div className="w-px flex-1 bg-[#1a2235]/10 my-1" />}
                    </div>
                    <div className={`${i < arr.length - 1 ? "pb-4" : "pb-0"}`}>
                      <p className="text-[12px] font-semibold text-[#1a2235] leading-tight">{item.label} <span className="font-normal text-[#1a2235]/50">— {item.type}</span></p>
                      <p className="text-[12px] text-[#1a2235]/50 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Four dimensions grid */}
              <p className="text-[13px] font-semibold text-[#1a2235] mt-6 mb-3">Four dimensions of your innovation experience</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: "👥", label: "Human desirability", sub: "Google NBU", q: "What do people need?" },
                  { icon: "↗", label: "Commercial viability", sub: "Ceeya", q: "Can this become a business?" },
                  { icon: "⬡", label: "Technological possibility", sub: "Google AI Labs", q: "What is newly possible?" },
                  { icon: "📊", label: "Real-world value", sub: "SAP FDE", q: "Does it deliver meaningful outcomes?" },
                ].map((d) => (
                  <div key={d.label} className="border border-[#1a2235]/10 rounded-lg p-3 bg-white/60">
                    <span className="text-[16px] block mb-1">{d.icon}</span>
                    <p className="text-[12px] font-semibold text-[#1a2235] leading-tight">{d.label}</p>
                    <p className="text-[11px] text-[#1a2235]/40 mt-0.5">{d.sub}</p>
                    <p className="text-[11px] text-[#1a2235]/55 mt-1">{d.q}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Social links */}
            <div className="flex items-center gap-4 mt-4">
              <a href="https://www.linkedin.com/in/leedavid/" target="_blank" rel="noopener noreferrer" className="text-xs text-[#1a2235]/35 hover:text-[#1a2235] transition-colors">LinkedIn</a>
              <a href="https://instagram.com/club.rewinds" target="_blank" rel="noopener noreferrer" className="text-xs text-[#1a2235]/35 hover:text-[#1a2235] transition-colors">Instagram</a>
              <a href="mailto:djteknokid@gmail.com" className="text-xs text-[#1a2235]/35 hover:text-[#1a2235] transition-colors">Email</a>
            </div>
          </div>

          {/* Footer */}
          <div>
            <p className="text-[10px] text-[#1a2235]/20 tracking-widest uppercase">Seoul · 2026</p>
          </div>
        </div>
      </div>

      {/* RIGHT — home menu, entries list, or notepad */}
      <div className={`${leftOpen ? "lg:w-[70%]" : "lg:w-full"} w-full relative bg-[#f0f1f3] overflow-hidden flex flex-col`}>

        {/* Top nav bar — only when browsing, not viewing content */}
        {!iframeSrc && !selected && (
          <div className="shrink-0 px-8 lg:px-10 pt-8 pb-0">
            <nav className="flex items-center gap-6 border-b border-[#1a2235]/10 pb-5">
            <button
              onClick={() => { setActive(null); setView("home"); setSelected(null); setIframeSrc(null); setLeftOpen(false); }}
              className={`text-[13px] transition-colors cursor-pointer pb-0.5 ${!active && view === "home" && !selected && !iframeSrc ? "text-[#1a2235] border-b-2 border-[#1a2235] font-medium" : "text-[#1a2235]/40 hover:text-[#1a2235]/70"}`}
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Home
            </button>
            <button
              onClick={() => { setActive("Past Projects"); setView("home"); setSelected(null); setIframeSrc(null); setLeftOpen(false); }}
              className={`text-[13px] transition-colors cursor-pointer pb-0.5 ${active === "Past Projects" ? "text-[#1a2235] border-b-2 border-[#1a2235] font-medium" : "text-[#1a2235]/40 hover:text-[#1a2235]/70"}`}
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Case Studies
            </button>
            <button
              onClick={() => { setActive("Blog"); setView("home"); setSelected(null); setIframeSrc(null); setLeftOpen(false); }}
              className={`text-[13px] transition-colors cursor-pointer pb-0.5 ${active === "Blog" ? "text-[#1a2235] border-b-2 border-[#1a2235] font-medium" : "text-[#1a2235]/40 hover:text-[#1a2235]/70"}`}
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Blog
            </button>
            <button
              onClick={() => { setActive("My Apps"); setView("home"); setSelected(null); setIframeSrc(null); setLeftOpen(false); }}
              className={`text-[13px] transition-colors cursor-pointer pb-0.5 ${active === "My Apps" ? "text-[#1a2235] border-b-2 border-[#1a2235] font-medium" : "text-[#1a2235]/40 hover:text-[#1a2235]/70"}`}
              style={{ fontFamily: "var(--font-inter)" }}
            >
              My Apps
            </button>
            <button
              onClick={() => { setActive(null); setView("about"); setSelected(null); setIframeSrc(null); setLeftOpen(true); }}
              className={`text-[13px] transition-colors cursor-pointer pb-0.5 ${view === "about" ? "text-[#1a2235] border-b-2 border-[#1a2235] font-medium" : "text-[#1a2235]/40 hover:text-[#1a2235]/70"}`}
              style={{ fontFamily: "var(--font-inter)" }}
            >
              About Me
            </button>
          </nav>
          </div>
        )}

        {/* Home — editorial magazine view */}
        {!active && view === "home" && !selected && !iframeSrc && (
          <div className="flex-1 overflow-y-auto" style={{ background: "#faf9f6" }}>
            <div style={{ padding: "48px 40px 80px" }}>

              {/* Always two-col: hero left, cards right */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0", borderTop: "1px solid #d8d7d0" }}>

                {/* LEFT COL — Hero article */}
                <div style={{ borderRight: "1px solid #d8d7d0", paddingRight: "48px" }}>
                  <button
                    onClick={() => openEntry(entries.find(e => e.href === "/blog/supervisor-experience")!)}
                    className="group w-full text-left cursor-pointer"
                    style={{ display: "block", padding: "40px 0" }}
                  >
                    <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#a09f98", marginBottom: "16px" }}>Blog · {timeAgo("2026-12-14")}</p>
                    <div style={{ marginBottom: "24px", overflow: "hidden" }}>
                      <Image
                        src="/blog-supervisor-experience-hero.png"
                        alt="When AI Agents Do Everything for You, It's No Longer User Experience. It's Supervisor Experience."
                        width={1270}
                        height={952}
                        style={{ width: "100%", height: "auto", display: "block" }}
                      />
                    </div>
                    <h2 className="group-hover:opacity-50 transition-opacity" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 36px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "16px" }}>
                      When AI Agents Do Everything for You, It&apos;s No Longer User Experience. It&apos;s Supervisor Experience.
                    </h2>
                    <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.6, color: "#66675f", marginBottom: "20px" }}>
                      When AI becomes autonomous, the role of the human fundamentally changes — and so must the experience we design for them.
                    </p>
                    <p style={{ fontFamily: "var(--font-inter)", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a09f98" }}>Read →</p>
                  </button>
                </div>

                {/* RIGHT COL — latest writing cards */}
                <div style={{ paddingLeft: "48px" }}>
                  <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, padding: "40px 0 16px" }}>Latest writing</p>
                  <div className="grid grid-cols-2 2xl:grid-cols-3 gap-4">
                    {entries.filter(e => e.tag === "Blog").map((e) => (
                      <button
                        key={e.title}
                        onClick={() => openEntry(e)}
                        className="group text-left cursor-pointer"
                        style={{ display: "flex", flexDirection: "column" }}
                      >
                        <div style={{ aspectRatio: "1/1", overflow: "hidden", marginBottom: "10px", background: "#e8e7e0" }}>
                          {blogHero[e.href] && (
                            <Image src={blogHero[e.href]} alt="" width={400} height={400} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} className="group-hover:opacity-80 transition-opacity" />
                          )}
                        </div>
                        <p style={{ fontFamily: "var(--font-inter)", fontSize: "10px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#a09f98", marginBottom: "6px" }}>{timeAgo(e.date)}</p>
                        <p className="group-hover:opacity-50 transition-opacity" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "15px", lineHeight: 1.3, letterSpacing: "-0.02em", color: "#20211e" }}>{e.title}</p>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* About Me */}
        {view === "about" && !active && !selected && !iframeSrc && (
          <div className="flex-1 overflow-y-auto" style={{ background: "#faf9f6", color: "#20211e" }}>
            <div className="px-10 lg:px-14 pt-14 pb-20 max-w-3xl">

              {/* Header */}
              <div className="pb-14">
                <p className="text-[11px] tracking-[0.19em] uppercase mb-5" style={{ color: "#66675f", fontFamily: "var(--font-inter)", fontWeight: 600 }}>About me / AI Product Management</p>
                <h1 className="mb-6" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(36px, 6vw, 64px)", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e" }}>
                  I build AI products that bring out the best in people.
                </h1>
                <p style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", maxWidth: "680px" }}>
                  I believe AI should free people from mundane, repetitive work so they can focus on what they do best — creating, innovating, and exercising human judgment.
                </p>
              </div>

              {/* Section 01 — Background */}
              <div className="py-14" style={{ borderTop: "1px solid #d8d7d0" }}>
                <p className="text-[11px] tracking-[0.19em] uppercase mb-3" style={{ color: "#66675f", fontFamily: "var(--font-inter)", fontWeight: 600 }}>01 / My background</p>
                <h2 className="mb-6" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em" }}>
                  Three backgrounds.<br />One fundamental question.
                </h2>
                <p className="mb-4" style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
                  I&apos;m a Principal AI Product Manager in SAP&apos;s Forward Deployed Engineering organization, with three distinct professional backgrounds: UX Engineering and Design at Google, Product Management at SAP, and entrepreneurship as a VC-backed startup founder.
                </p>
                <p className="mb-6" style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
                  As AI accelerates how we build products, I believe the greater challenge is deciding what is worth building.
                </p>
                <blockquote className="my-8 pl-6" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em", borderLeft: "2px solid #52634b", margin: "32px 0" }}>
                  What do we need to build?
                </blockquote>
                <p className="mb-8" style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
                  Each of my experiences helps me answer that question from a different perspective.
                </p>

                {/* Triangle diagram 1 */}
                <div className="mb-8" style={{ background: "#f0efe9", padding: "24px 18px 16px" }}>
                  <svg viewBox="0 0 700 410" role="img" style={{ display: "block", width: "100%", height: "auto", maxWidth: "660px", margin: "0 auto" }}>
                    <g fill="none" stroke="#85877d"><path d="M350 92 565 324 135 324Z"/><path d="M350 92V247M135 324 350 247 565 324" strokeDasharray="3 5"/></g>
                    <g fill="#20211e"><circle cx="350" cy="92" r="4"/><circle cx="135" cy="324" r="4"/><circle cx="565" cy="324" r="4"/></g>
                    <g textAnchor="middle" fill="#20211e" fontFamily="Georgia,serif" fontSize="24"><text x="350" y="58">UX Engineering</text><text x="135" y="365">Product Management</text><text x="565" y="365">Entrepreneurship</text></g>
                    <g textAnchor="middle" fill="#66675f" fontFamily="Arial,sans-serif" fontSize="11" letterSpacing="2"><text x="350" y="29">GOOGLE</text><text x="135" y="342">SAP</text><text x="565" y="342">STARTUP</text></g>
                    <g textAnchor="middle" fill="#66675f" fontFamily="Arial,sans-serif" fontSize="13"><text x="350" y="78">Build &amp; validate</text><text x="135" y="385">Align &amp; prioritize</text><text x="565" y="385">Discover &amp; commercialize</text></g>
                    <circle cx="350" cy="247" r="88" fill="#242720"/>
                    <g fill="#faf9f6" textAnchor="middle" fontFamily="Georgia,serif" fontSize="25"><text x="350" y="222">What do</text><text x="350" y="252">we need</text><text x="350" y="282">to build?</text></g>
                  </svg>
                  <div className="flex justify-between pt-3" style={{ borderTop: "1px solid #d8d7d0", fontFamily: "var(--font-inter)", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#66675f" }}>
                    <span>Three experiences. One purpose.</span><span>Fig. 01</span>
                  </div>
                </div>

                {/* Three pillars */}
                <div className="grid grid-cols-3 gap-6 mt-8">
                  {[
                    { num: "01 / GOOGLE", title: "Build to validate.", body: "My UX engineering background enables me to turn ideas into functional prototypes with real data, test them with users and validate business opportunities before committing significant engineering resources." },
                    { num: "02 / SAP", title: "Align to execute.", body: "Working in a complex enterprise organization has taught me to align engineering, UX and product leadership through prototypes, storytelling and evidence — turning individual ideas into shared product direction." },
                    { num: "03 / STARTUP", title: "Build with customers.", body: "As a founder, I had to sell my products, build customer relationships and translate their needs into features people would pay for. I establish a regular cadence with users, involve them in development and help them become product champions." },
                  ].map(({ num, title, body }) => (
                    <div key={num} className="pt-4" style={{ borderTop: "1px solid #d8d7d0" }}>
                      <p className="mb-3" style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#66675f" }}>{num}</p>
                      <h3 className="mb-3" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "20px", lineHeight: 1.15, letterSpacing: "-0.03em" }}>{title}</h3>
                      <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.65, color: "#66675f" }}>{body}</p>
                    </div>
                  ))}
                </div>

                <blockquote className="mt-10" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(24px, 3.5vw, 38px)", lineHeight: 1.15, letterSpacing: "-0.045em", borderLeft: "2px solid #52634b", paddingLeft: "24px" }}>
                  AI is accelerating how we build.<br />My strength is accelerating how we determine <em style={{ color: "#52634b" }}>what to build.</em>
                </blockquote>
              </div>

              {/* Section 02 — Methodology */}
              <div className="py-14" style={{ borderTop: "1px solid #d8d7d0" }}>
                <p className="text-[11px] tracking-[0.19em] uppercase mb-3" style={{ color: "#66675f", fontFamily: "var(--font-inter)", fontWeight: 600 }}>02 / My methodology</p>
                <h2 className="mb-4" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em" }}>
                  How I work.
                </h2>
                <p className="mb-8" style={{ fontFamily: "var(--font-inter)", fontSize: "19px", lineHeight: 1.55, color: "#66675f", maxWidth: "680px" }}>
                  I focus on three things to discover, validate and deliver business value — together with the team and our customers.
                </p>

                {/* Triangle diagram 2 */}
                <div className="mb-8" style={{ background: "#f0efe9", padding: "24px 18px 16px" }}>
                  <svg viewBox="0 0 700 410" role="img" style={{ display: "block", width: "100%", height: "auto", maxWidth: "660px", margin: "0 auto" }}>
                    <defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 6 3 0 6" fill="none" stroke="#52634b"/></marker></defs>
                    <path d="M350 92 565 324 135 324Z" fill="none" stroke="#85877d"/>
                    <path d="M350 92V247M135 324 350 247 565 324" fill="none" stroke="#85877d" strokeDasharray="3 5"/>
                    <g stroke="#52634b" fill="none" markerEnd="url(#arrow)"><path d="M421 169 469 221"/><path d="M415 324H286"/><path d="M215 238 267 182"/></g>
                    <g fill="#20211e"><circle cx="350" cy="92" r="4"/><circle cx="135" cy="324" r="4"/><circle cx="565" cy="324" r="4"/></g>
                    <g textAnchor="middle" fill="#20211e" fontFamily="Georgia,serif" fontSize="24"><text x="350" y="58">Shared context</text><text x="135" y="365">Feedback loops</text><text x="565" y="365">Functional prototypes</text></g>
                    <g textAnchor="middle" fill="#66675f" fontFamily="Arial,sans-serif" fontSize="11" letterSpacing="2"><text x="350" y="29">01 / DISCOVER</text><text x="135" y="342">03 / EVOLVE</text><text x="565" y="342">02 / VALIDATE</text></g>
                    <g textAnchor="middle" fill="#66675f" fontFamily="Arial,sans-serif" fontSize="13"><text x="350" y="78">Knowledge · Strategy · Alignment</text><text x="135" y="385">Users · Evidence · Outcomes</text><text x="565" y="385">Real data · Feasibility · Speed</text></g>
                    <circle cx="350" cy="247" r="88" fill="#242720"/>
                    <g fill="#faf9f6" textAnchor="middle" fontFamily="Georgia,serif" fontSize="32"><text x="350" y="242">Business</text><text x="350" y="278">value.</text></g>
                  </svg>
                  <div className="flex justify-between pt-3" style={{ borderTop: "1px solid #d8d7d0", fontFamily: "var(--font-inter)", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#66675f" }}>
                    <span>Product development framework</span><span>Fig. 02</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 mt-8">
                  {[
                    { num: "01 / DISCOVER", title: "Build shared context.", body: "Create a living knowledge hub accessible to humans and AI. Bring together domain expertise, customer insights and technical knowledge to collectively identify business opportunities, align priorities and define success." },
                    { num: "02 / VALIDATE", title: "Prototype with real-world data.", body: "Build functional prototypes within the existing development environment whenever possible. Partner with engineering to integrate real data through APIs or use representative datasets. Validate the product, not just the interface." },
                    { num: "03 / EVOLVE", title: "Create continuous feedback loops.", body: "Bring users into development early and establish a regular cadence. Enable the entire team to observe user behavior, measure business outcomes and continuously refine product decisions based on evidence." },
                  ].map(({ num, title, body }) => (
                    <div key={num} className="pt-4" style={{ borderTop: "1px solid #d8d7d0" }}>
                      <p className="mb-3" style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#66675f" }}>{num}</p>
                      <h3 className="mb-3" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "20px", lineHeight: 1.15, letterSpacing: "-0.03em" }}>{title}</h3>
                      <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.65, color: "#66675f" }}>{body}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 03 — Selected work */}
              <div className="py-14" style={{ borderTop: "1px solid #d8d7d0" }}>
                <p className="text-[11px] tracking-[0.19em] uppercase mb-3" style={{ color: "#66675f", fontFamily: "var(--font-inter)", fontWeight: 600 }}>03 / Selected work</p>
                <h2 className="mb-4" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em" }}>
                  Different products.<br />Same mission.
                </h2>
                <p className="mb-6" style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
                  Throughout my career, I&apos;ve worked on products across consumer and enterprise markets with a common purpose — amplifying human capabilities.
                </p>
                <div>
                  {[
                    { name: "Google Mixboard", desc: "Empowering human creativity." },
                    { name: "SAP FioriWeb", desc: "Empowering people to turn ideas into applications." },
                    { name: "Ceeya", desc: "Empowering individual entrepreneurs." },
                    { name: "PG&E", desc: "Empowering informed decision-making." },
                    { name: "Rio Tinto", desc: "Empowering human expertise and professional judgment." },
                  ].map(({ name, desc }) => (
                    <div key={name} className="grid grid-cols-2 gap-5 py-4 items-baseline" style={{ borderTop: "1px solid #d8d7d0" }}>
                      <h3 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "22px", letterSpacing: "-0.03em", margin: 0 }}>{name}</h3>
                      <p style={{ fontFamily: "var(--font-inter)", fontSize: "15px", color: "#66675f", margin: 0 }}>{desc}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-8" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 32px)", lineHeight: 1.25, letterSpacing: "-0.03em" }}>
                  Different industries. Different users. The same belief: technology should make people better at what they do.
                </p>
              </div>

              {/* Section 04 — What's next */}
              <div className="py-14" style={{ borderTop: "1px solid #d8d7d0" }}>
                <p className="text-[11px] tracking-[0.19em] uppercase mb-3" style={{ color: "#66675f", fontFamily: "var(--font-inter)", fontWeight: 600 }}>04 / What&apos;s next</p>
                <h2 className="mb-4" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(26px, 4vw, 42px)", lineHeight: 1.08, letterSpacing: "-0.045em" }}>
                  What excites me.
                </h2>
                <p className="mb-4" style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
                  I&apos;m drawn to emerging technologies, unexplored opportunities and intellectually curious people.
                </p>
                <p className="mb-4" style={{ fontFamily: "var(--font-inter)", fontSize: "16px", lineHeight: 1.65, color: "#66675f", maxWidth: "680px" }}>
                  I thrive in entrepreneurial environments where speed and innovation are part of everyday work, where ideas are tested rather than debated endlessly, and where the boundaries between product, design and engineering are fluid.
                </p>
                <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(22px, 3vw, 32px)", lineHeight: 1.25, letterSpacing: "-0.03em" }}>
                  What excites me most isn&apos;t launching a product. It&apos;s seeing real people use something I helped build — and watching it grow.
                </p>
              </div>

            </div>
          </div>
        )}

        {/* Entries list view */}
        {active && !selected && !iframeSrc && (
          <div className="flex-1 overflow-y-auto" style={{ background: "#faf9f6" }}>
            <div style={{ padding: "48px 40px 80px" }}>
              {active === "Blog" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "32px" }}>
                  {filtered.map((e) => (
                    <button
                      key={e.title}
                      onClick={() => openEntry(e)}
                      className="group text-left cursor-pointer"
                      style={{ display: "flex", flexDirection: "column" }}
                    >
                      <div style={{ aspectRatio: "1/1", overflow: "hidden", marginBottom: "16px", background: "#e8e7e0" }}>
                        {blogHero[e.href] && (
                          <Image src={blogHero[e.href]} alt="" width={400} height={600} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} className="group-hover:opacity-80 transition-opacity" />
                        )}
                      </div>
                      <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#a09f98", marginBottom: "8px" }}>{timeAgo(e.date)}</p>
                      <h3 className="group-hover:opacity-50 transition-opacity" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(16px, 2vw, 20px)", lineHeight: 1.2, letterSpacing: "-0.03em", color: "#20211e", marginBottom: "8px" }}>{e.title}</h3>
                      <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", lineHeight: 1.6, color: "#66675f" }}>{e.description}</p>
                    </button>
                  ))}
                </div>
              ) : active === "My Apps" ? (
                <div>
                  <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "32px" }}>My Apps · Things I&apos;ve built for myself</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "2px" }}>
                    {filtered.map((e) => {
                      const appMeta: Record<string, { stack: string; status: string; color: string; launchUrl?: string }> = {
                        "/video-tools":   { stack: "Next.js · ffmpeg.wasm",   status: "Live",           color: "#1a2235" },
                        "#iqpacks":       { stack: "SwiftUI · iOS",           status: "In development", color: "#1a2235" },
                        "#basketball":    { stack: "Next.js · AI",            status: "In development", color: "#1a2235" },
                        "#summer2026":    { stack: "Vite · React",            status: "Live",           color: "#52634b" },
                      };
                      const hrefKey = e.href === "#" ? `#${e.title.toLowerCase().replace(/\s+/g, "")}` : e.href;
                      const meta = appMeta[hrefKey] ?? appMeta[e.href] ?? { stack: "", status: "In development", color: "#1a2235" };
                      const hasLink = e.href && e.href !== "#";
                      return (
                        <div
                          key={e.title}
                          style={{ padding: "32px", background: "white", display: "flex", flexDirection: "column", gap: "12px" }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span style={{ fontFamily: "var(--font-inter)", fontSize: "10px", letterSpacing: "0.14em", textTransform: "uppercase", color: meta.color === "#52634b" ? "#52634b" : "#a09f98", fontWeight: 600, background: meta.color === "#52634b" ? "#eef1ec" : "#f0f1f3", padding: "3px 8px", borderRadius: "2px" }}>{meta.status}</span>
                            <span style={{ fontFamily: "var(--font-inter)", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a09f98" }}>{timeAgo(e.date)}</span>
                          </div>
                          <h3 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(20px, 2.5vw, 28px)", lineHeight: 1.1, letterSpacing: "-0.03em", color: "#20211e" }}>{e.title}</h3>
                          <p style={{ fontFamily: "var(--font-inter)", fontSize: "13px", lineHeight: 1.6, color: "#66675f", flex: 1 }}>{e.description}</p>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "4px" }}>
                            <p style={{ fontFamily: "var(--font-inter)", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a09f98" }}>{meta.stack}</p>
                            {hasLink && (
                              <button onClick={() => openEntry(e)} style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#20211e", border: "1px solid #d8d7d0", padding: "5px 12px", cursor: "pointer", background: "transparent" }} className="hover:opacity-60 transition-opacity">
                                Open →
                              </button>
                            )}
                            {!hasLink && meta.launchUrl && (
                              <a href={meta.launchUrl} target="_blank" rel="noopener noreferrer" style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#20211e", border: "1px solid #d8d7d0", padding: "5px 12px", textDecoration: "none" }} className="hover:opacity-60 transition-opacity">
                                Launch →
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  {filtered.map((e) => {
                    const logoSrc: Record<string, string> = {
                      "/work/pge-grid-interconnection": "/logo-pge.png",
                      "/work/google-mixboard": "/logo-google.png",
                    };
                    const monogram: Record<string, { text: string; color: string }> = {
                      "/work/rio-tinto-tasklist-agent": { text: "RT", color: "#c0392b" },
                    };
                    const logo = logoSrc[e.href];
                    const mono = monogram[e.href];
                    return (
                      <button
                        key={e.title}
                        onClick={() => openEntry(e)}
                        className="group w-full text-left cursor-pointer"
                        style={{ display: "block", padding: "24px 0", borderTop: "1px solid #d8d7d0" }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                          {logo && <Image src={logo} alt="" width={20} height={20} style={{ width: "20px", height: "20px", objectFit: "contain" }} />}
                          {mono && <span style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "11px", fontWeight: 700, color: mono.color }}>{mono.text}</span>}
                          <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#a09f98" }}>{timeAgo(e.date)}</p>
                        </div>
                        <h3 className="group-hover:opacity-50 transition-opacity" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "clamp(18px, 2.5vw, 24px)", lineHeight: 1.2, letterSpacing: "-0.03em", color: "#20211e", marginBottom: "8px" }}>
                          {e.title}
                        </h3>
                        <p style={{ fontFamily: "var(--font-inter)", fontSize: "14px", lineHeight: 1.6, color: "#66675f", maxWidth: "560px" }}>{e.description}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notepad view */}
        {selected && (
          <div className="flex-1 overflow-y-auto bg-white"
            style={{
              backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, #e8eaf0 27px, #e8eaf0 28px)",
              backgroundPositionY: "48px",
            }}
          >
            {/* Red margin line */}
            <div className="absolute top-0 bottom-0 left-14 w-px bg-red-300/50 pointer-events-none" />

            <div className="relative px-20 pt-10 pb-16">
              {/* Close */}
              <button
                onClick={goBack}
                className="text-xs text-[#1a2235]/40 hover:text-[#1a2235] transition-colors tracking-widest uppercase mb-8 cursor-pointer block"
              >
                ← Back
              </button>

              {/* Meta */}
              <div className="flex items-center gap-2 mb-5">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${tagColors[selected.tag]}`}>
                  {selected.tag}
                </span>
                <span className="text-xs text-[#1a2235]/30">{timeAgo(selected.date)}</span>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-bold text-[#1a2235] mb-8 leading-snug">
                {selected.title}
              </h2>

              {/* Body */}
              <div className="space-y-5">
                {selected.body.split("\n\n").map((para, i) => (
                  <p key={i} className="text-sm text-[#1a2235]/70 leading-7">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Iframe view — case studies and blog pages */}
        {iframeSrc && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="shrink-0 px-8 lg:px-10 pt-6 pb-3">
              <button
                onClick={goBack}
                className="text-xs text-[#1a2235]/40 hover:text-[#1a2235] transition-colors tracking-widest uppercase cursor-pointer"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                ← Back
              </button>
            </div>
            <iframe
              src={iframeSrc}
              className="flex-1 w-full border-0"
              title="content"
            />
          </div>
        )}
      </div>

    </main>
  );
}
