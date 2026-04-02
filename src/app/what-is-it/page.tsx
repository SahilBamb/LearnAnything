"use client";

import Link from "next/link";
import { MarketingNav } from "@/components/marketing-nav";
import {
  Brain,
  Target,
  Code,
  Layers,
  MessageSquare,
  GitBranch,
  Trophy,
  Users,
  Award,
  Map,
  PlayCircle,
  Check,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const sections: {
  icon: LucideIcon;
  title: string;
  description: string;
  bullets: string[];
}[] = [
  {
    icon: Brain,
    title: "Courses that adapt to you",
    description:
      "Every course is generated uniquely by AI based on your goals, existing knowledge, and learning patterns. No two learners get the same experience.",
    bullets: [
      "Personalized curriculum generation",
      "Multi-section structured courses",
      "Progressive difficulty scaling",
      "Note-aware course adaptation",
    ],
  },
  {
    icon: Target,
    title: "Know where you stand",
    description:
      "Before learning begins, an AI-crafted diagnostic test maps your existing knowledge. This ensures your course starts exactly where you need it.",
    bullets: [
      "AI-generated placement questions",
      "Detailed strength/weakness analysis",
      "Animated assessment results",
      "Mastery scoring (0-100)",
    ],
  },
  {
    icon: Code,
    title: "Learn by doing",
    description:
      "Go beyond reading. Execute JavaScript and TypeScript directly in code sandboxes, visualize concepts with Mermaid diagrams, and test your understanding with teach-back mode.",
    bullets: [
      "In-browser code execution",
      "Mermaid diagram rendering",
      "AI-evaluated teach-back",
      "Rich markdown content",
    ],
  },
  {
    icon: Layers,
    title: "Remember what you learn",
    description:
      "AI generates flashcards from your lessons, then schedules reviews using the SM-2 spaced repetition algorithm. You'll retain knowledge for months, not minutes.",
    bullets: [
      "AI-generated flashcards",
      "SM-2 spaced repetition",
      "Daily review sessions",
      "Due card tracking",
    ],
  },
  {
    icon: MessageSquare,
    title: "Your personal AI tutor",
    description:
      "Chat with an AI that knows your entire learning history. Ask questions, request explanations, or just have a conversation about what you're studying.",
    bullets: [
      "Context-aware conversations",
      "Topic-filtered chat",
      "Persistent message history",
      "Markdown-rendered responses",
    ],
  },
  {
    icon: GitBranch,
    title: "Visualize connections",
    description:
      "See how concepts relate to each other with AI-generated knowledge graphs. Interactive, draggable nodes help you understand the bigger picture.",
    bullets: [
      "AI-extracted concepts",
      "Interactive node visualization",
      "Relationship mapping",
      "Color-coded concept groups",
    ],
  },
  {
    icon: Trophy,
    title: "Stay motivated",
    description:
      "Earn XP for every action, level up, maintain daily streaks, and unlock achievements. Confetti celebrations make progress feel rewarding.",
    bullets: [
      "XP and leveling system",
      "15+ unlockable achievements",
      "Daily streak tracking",
      "Confetti celebrations",
    ],
  },
  {
    icon: Users,
    title: "Learn together",
    description:
      "Create or join study groups around any topic. Start discussion threads, share insights, and see your peers' progress.",
    bullets: [
      "Create and join groups",
      "Threaded discussions",
      "Member profiles with levels",
      "Invite code sharing",
    ],
  },
  {
    icon: Award,
    title: "Take it with you",
    description:
      "Export your courses as PDFs, flashcards in Anki format, and earn beautiful completion certificates when you master a topic.",
    bullets: [
      "PDF course export",
      "Anki flashcard export",
      "SVG completion certificates",
      "Shareable progress cards",
    ],
  },
  {
    icon: Map,
    title: "Plan your journey",
    description:
      "Tell the AI your learning goal, and it maps out a multi-topic learning path. Get day-by-day study plans tailored to your schedule.",
    bullets: [
      "AI-generated learning roadmaps",
      "Daily study schedules",
      "Goal-oriented planning",
      "Multi-topic sequencing",
    ],
  },
];

const sectionLabels = [
  "Adaptive AI Courses",
  "Diagnostic Testing",
  "Interactive Learning",
  "Flashcards & Spaced Repetition",
  "AI Study Buddy",
  "Knowledge Graphs",
  "Gamification",
  "Study Groups",
  "Export & Certificates",
  "Learning Paths & Study Plans",
];

export default function WhatIsItPage() {
  return (
    <div className="ambient-light min-h-screen bg-gradient-to-b from-white via-stone-50/50 to-white text-slate-900">
      <div className="relative z-10">
        <MarketingNav />

        {/* Hero */}
        <section className="pt-32 pb-12 px-6 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold">
            What Is LearnAnything?
          </h1>
          <p className="text-lg text-slate-500 mt-4">
            A walkthrough of every major feature. Watch the demos to see it in
            action.
          </p>
        </section>

        {/* Feature Sections */}
        {sections.map((section, i) => {
          const Icon = section.icon;
          const isEven = i % 2 === 0;

          return (
            <section key={i} className="py-20 px-6 max-w-6xl mx-auto">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-6 text-center">
                {sectionLabels[i]}
              </p>
              <div className="grid md:grid-cols-2 gap-12 items-center">
                {/* Text side */}
                <div className={isEven ? "md:order-1" : "md:order-2"}>
                  <div className="h-12 w-12 rounded-xl bg-teal-50 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-teal-600" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold mt-5">
                    {section.title}
                  </h2>
                  <p className="text-slate-500 mt-4 leading-relaxed text-lg">
                    {section.description}
                  </p>
                  <ul className="mt-6 space-y-3">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-slate-600"
                      >
                        <Check className="h-5 w-5 text-teal-600 mt-0.5 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Video placeholder */}
                <div className={isEven ? "md:order-2" : "md:order-1"}>
                  <div className="glass-light-card rounded-2xl aspect-video flex items-center justify-center">
                    <div className="text-center">
                      <PlayCircle className="h-16 w-16 text-slate-300 mx-auto" />
                      <p className="text-sm text-slate-400 mt-3">
                        Demo coming soon
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* Bottom CTA */}
        <section className="py-20 px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold">
            Ready to see it for yourself?
          </h2>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/get-started"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-8 py-3.5 text-sm font-medium text-white transition-all hover:bg-teal-700 hover:shadow-lg hover:shadow-teal-600/20"
            >
              Start Learning
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 rounded-xl glass-light-card px-8 py-3.5 text-sm font-medium text-slate-700 transition-all hover:text-slate-900"
            >
              Read the Docs
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-black/5 py-8 px-6 text-center">
          <p className="text-sm text-slate-400">
            Built with Next.js, OpenAI, and Prisma
          </p>
        </footer>
      </div>
    </div>
  );
}
