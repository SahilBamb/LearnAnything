"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MasteryBadge } from "@/components/mastery-badge";
import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  Compass,
  Users,
  FileText,
  Layers,
  MessageCircle,
  Pencil,
  Plus,
  Sparkles,
  Trophy,
  ArrowRight,
  GraduationCap,
  Stethoscope,
} from "lucide-react";
import { UserNav } from "@/components/user-nav";
import { XpBar } from "@/components/xp-bar";

interface DashboardData {
  totalTopics: number;
  totalCourses: number;
  totalLessons: number;
  totalProblems: number;
  averageMastery: number;
  highestMasteryTopic: { title: string; score: number; id: string } | null;
  recentActivity: {
    id: string;
    topicId: string;
    topicTitle: string;
    type: string;
    score: number;
    date: string;
  }[];
  topics: {
    id: string;
    title: string;
    mastery: number;
    courseCount: number;
    status: string;
  }[];
}

function timeAgo(iso: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(iso).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <Skeleton className="mb-8 h-10 w-48 bg-white/5" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl bg-white/5" />
            ))}
          </div>
          <Skeleton className="mt-8 h-64 w-full rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background ambient-bg">
        <p className="text-white/50">Failed to load dashboard.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="mx-auto max-w-6xl px-6 py-12">
        {/* Header */}
        <div className="glass rounded-2xl px-6 py-5 mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white/90 flex items-center gap-2">
              <BrainCircuit className="h-6 w-6 text-violet-400" />
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-white/40">
              Your learning overview
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/topics">
              <Button
                variant="secondary"
                className="glass gap-2 border-white/[0.08] bg-white/[0.04] text-white/70 hover:bg-white/[0.08]"
                size="sm"
              >
                <BookOpen className="h-4 w-4" />
                Topics
              </Button>
            </Link>
            <Link href="/">
              <Button className="gap-2 bg-violet-500/80 text-white hover:bg-violet-500/90" size="sm">
                <Plus className="h-4 w-4" />
                New Topic
              </Button>
            </Link>
            <UserNav />
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/10">
                <BookOpen className="h-4 w-4 text-violet-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">
              {data.totalTopics}
            </p>
            <p className="text-xs text-white/35 mt-1">Topics</p>
          </div>

          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
                <FileText className="h-4 w-4 text-blue-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">
              {data.totalLessons}
            </p>
            <p className="text-xs text-white/35 mt-1">Lessons Generated</p>
          </div>

          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10">
                <Pencil className="h-4 w-4 text-emerald-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">
              {data.totalProblems}
            </p>
            <p className="text-xs text-white/35 mt-1">Practice Problems</p>
          </div>

          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10">
                <Trophy className="h-4 w-4 text-amber-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">
              {data.averageMastery}%
            </p>
            <p className="text-xs text-white/35 mt-1">Average Mastery</p>
          </div>
        </div>

        {/* XP & Level Progress */}
        <div className="mb-8">
          <XpBar />
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left column: Topics + Best topic */}
          <div className="lg:col-span-3 space-y-6">
            {/* Topic mastery overview */}
            <div className="glass-md rounded-2xl p-6">
              <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-violet-400" />
                Topic Mastery
              </h2>
              {data.topics.length === 0 ? (
                <div className="flex flex-col items-center py-8">
                  <Sparkles className="mb-3 h-10 w-10 text-white/10" />
                  <p className="text-sm text-white/40">
                    No topics yet. Start learning something new!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.topics.map((topic) => (
                    <Link key={topic.id} href={`/analytics/${topic.id}`}>
                      <div className="glass-card rounded-xl px-4 py-3 flex items-center justify-between group">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white/80 truncate group-hover:text-violet-400 transition-colors">
                            {topic.title}
                          </p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-white/30">
                              {topic.courseCount}{" "}
                              {topic.courseCount === 1 ? "course" : "courses"}
                            </span>
                            <span className="text-xs text-white/20 capitalize">
                              {topic.status.replace(/_/g, " ")}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-4">
                          <div className="w-24 h-1.5 rounded-full bg-white/5 overflow-hidden hidden sm:block">
                            <div
                              className="h-full rounded-full bg-violet-400/60 transition-all duration-1000"
                              style={{ width: `${topic.mastery}%` }}
                            />
                          </div>
                          <MasteryBadge score={topic.mastery} size="sm" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Highest mastery highlight */}
            {data.highestMasteryTopic && data.highestMasteryTopic.score > 0 && (
              <div className="glass rounded-2xl p-5 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 shrink-0">
                  <Trophy className="h-6 w-6 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/40 mb-0.5">Best Topic</p>
                  <p className="text-sm font-semibold text-white/90 truncate">
                    {data.highestMasteryTopic.title}
                  </p>
                </div>
                <MasteryBadge
                  score={data.highestMasteryTopic.score}
                  size="default"
                />
              </div>
            )}
          </div>

          {/* Right column: Recent activity */}
          <div className="lg:col-span-2">
            <div className="glass-md rounded-2xl p-6">
              <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-400" />
                Recent Activity
              </h2>
              {data.recentActivity.length === 0 ? (
                <div className="flex flex-col items-center py-8">
                  <Sparkles className="mb-3 h-10 w-10 text-white/10" />
                  <p className="text-sm text-white/40">No activity yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.recentActivity.map((entry) => (
                    <Link
                      key={entry.id}
                      href={`/learn/${entry.topicId}`}
                    >
                      <div className="glass rounded-xl px-4 py-3 hover:bg-white/[0.04] transition-colors">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full shrink-0 ${
                              entry.type === "diagnostic"
                                ? "bg-blue-500/10"
                                : "bg-emerald-500/10"
                            }`}
                          >
                            {entry.type === "diagnostic" ? (
                              <Stethoscope className="h-3.5 w-3.5 text-blue-400" />
                            ) : (
                              <GraduationCap className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white/80 truncate">
                              {entry.topicTitle}
                            </p>
                            <p className="text-xs text-white/30">
                              {entry.type === "diagnostic"
                                ? "Diagnostic"
                                : "Final Exam"}{" "}
                              · Score: {entry.score}%
                            </p>
                          </div>
                          <span className="text-xs text-white/20 shrink-0">
                            {timeAgo(entry.date)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="mt-6 glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-white/70 mb-3">
                Quick Actions
              </h3>
              <div className="space-y-2">
                <Link href="/" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <Plus className="h-4 w-4 text-violet-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      Learn a new topic
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/review" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <Layers className="h-4 w-4 text-amber-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      Review flashcards
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/topics" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <BookOpen className="h-4 w-4 text-blue-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      Browse your topics
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/achievements" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <Trophy className="h-4 w-4 text-emerald-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      View achievements
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/study-buddy" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <MessageCircle className="h-4 w-4 text-cyan-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      AI Study Buddy
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/learning-paths" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <Compass className="h-4 w-4 text-pink-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      Learning paths
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/study-plan" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <CalendarDays className="h-4 w-4 text-orange-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      Study plan
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/groups" className="block">
                  <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
                    <Users className="h-4 w-4 text-indigo-400" />
                    <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      Study groups
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 ml-auto" />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-xs text-white/15">
            <span className="text-gradient">LearnAnything</span> — AI-powered
            adaptive learning
          </p>
        </div>
      </div>
    </div>
  );
}
