"use client";

import Link from "next/link";
import { MarketingNav } from "@/components/marketing-nav";
import {
  Brain,
  Target,
  Layers,
  Code,
  MessageSquare,
  Users,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Adaptive AI Courses",
    description:
      "Courses generated and adapted by AI based on your knowledge level, learning pace, and diagnostic results.",
  },
  {
    icon: Target,
    title: "Smart Diagnostics",
    description:
      "Take placement tests that map your existing knowledge, so you never waste time re-learning what you already know.",
  },
  {
    icon: Layers,
    title: "Spaced Repetition",
    description:
      "AI-generated flashcards with the SM-2 algorithm ensure you retain what you learn for the long term.",
  },
  {
    icon: Code,
    title: "Interactive Content",
    description:
      "Code sandboxes, Mermaid diagrams, and teach-back exercises make learning hands-on and engaging.",
  },
  {
    icon: MessageSquare,
    title: "AI Study Buddy",
    description:
      "Chat with an AI tutor that knows your courses, your progress, and can explain anything differently.",
  },
  {
    icon: Users,
    title: "Study Groups",
    description:
      "Create or join study groups, discuss topics with peers, and learn collaboratively.",
  },
];

const steps = [
  {
    number: "1",
    title: "Tell us your goal",
    description:
      "Describe what you want to learn and your current knowledge level.",
  },
  {
    number: "2",
    title: "Take a diagnostic",
    description:
      "AI creates a placement test to understand exactly where you are.",
  },
  {
    number: "3",
    title: "Get your course",
    description:
      "Receive a personalized, multi-section course tailored to you.",
  },
  {
    number: "4",
    title: "Master & grow",
    description:
      "Practice, review flashcards, take exams, and watch your mastery rise.",
  },
];

const stats = [
  { value: "10+", label: "Phases Built" },
  { value: "50+", label: "API Endpoints" },
  { value: "AI", label: "Powered" },
  { value: "Open", label: "Source" },
];

export default function Home() {
  return (
    <div className="ambient-light min-h-screen bg-gradient-to-b from-white via-stone-50/50 to-white text-slate-900">
      <div className="relative z-10">
        <MarketingNav />

        {/* Hero */}
        <section className="mx-auto max-w-4xl px-6 pt-32 pb-16 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
            Learn <span className="text-teal-600">Anything</span>.
            <br />
            Master Everything.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500 sm:text-xl">
            An AI-powered platform that builds personalized courses adapted to
            how you think, what you know, and how you learn best.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/get-started"
              className="rounded-xl bg-teal-600 px-8 py-3.5 font-medium text-white transition-all hover:bg-teal-700 hover:shadow-lg hover:shadow-teal-600/20"
            >
              Start Learning
            </Link>
            <Link
              href="/docs"
              className="glass-light rounded-xl px-8 py-3.5 font-medium text-slate-700 transition-colors hover:bg-black/5"
            >
              Read the Docs
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="mx-auto mt-32 max-w-5xl px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="glass-light-card rounded-2xl p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50">
                  <f.icon className="h-6 w-6 text-teal-600" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">
                  {f.title}
                </h3>
                <p className="mt-2 leading-relaxed text-slate-500">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="mx-auto mt-32 max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold text-slate-900">How it works</h2>
          <p className="mt-3 text-slate-500">
            From zero to mastery in four simple steps.
          </p>
          <div className="mt-12 grid gap-10 sm:grid-cols-2 md:grid-cols-4">
            {steps.map((s) => (
              <div key={s.number}>
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-teal-600 font-bold text-white">
                  {s.number}
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{s.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Bar */}
        <section className="mx-auto mt-32 max-w-4xl px-6">
          <div className="glass-light-md grid grid-cols-2 gap-8 rounded-2xl px-6 py-8 text-center md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-bold text-teal-600">
                  {s.value}
                </div>
                <div className="mt-1 text-sm text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mt-32 px-6 pb-32 text-center">
          <h2 className="text-3xl font-bold">Ready to start learning?</h2>
          <p className="mt-3 text-slate-500">
            It&apos;s free, it&apos;s AI-powered, and it adapts to you.
          </p>
          <Link
            href="/get-started"
            className="mt-8 inline-block rounded-xl bg-teal-600 px-8 py-3.5 font-medium text-white transition-all hover:bg-teal-700 hover:shadow-lg hover:shadow-teal-600/20"
          >
            Get Started Free
          </Link>
        </section>

        {/* Footer */}
        <footer className="border-t border-black/5 px-6 py-8 text-center">
          <p className="text-sm text-slate-400">
            Built with Next.js, OpenAI, and Prisma
          </p>
          <div className="mt-2 flex items-center justify-center gap-4 text-sm">
            <a
              href="https://github.com/sahilbamb/LearnAnything"
              className="text-teal-600 transition-colors hover:text-teal-700"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <Link
              href="/docs"
              className="text-teal-600 transition-colors hover:text-teal-700"
            >
              Docs
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
