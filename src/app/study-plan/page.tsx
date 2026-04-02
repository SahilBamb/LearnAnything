"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  CalendarDays,
  Loader2,
  BookOpen,
  Layers,
  Pencil,
  GraduationCap,
  Sparkles,
  Check,
} from "lucide-react";

interface Task {
  type: string;
  description: string;
  topicTitle: string;
}

interface DayPlan {
  day: number;
  tasks: Task[];
}

interface StudyPlan {
  id: string;
  title: string;
  goals: DayPlan[];
  durationDays: number;
  startDate: string;
}

const DURATION_OPTIONS = [7, 14, 21, 30];

const TASK_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  study:    { icon: BookOpen,      color: "text-blue-400",    bg: "bg-blue-500/10" },
  review:   { icon: Layers,        color: "text-amber-400",   bg: "bg-amber-500/10" },
  practice: { icon: Pencil,        color: "text-emerald-400", bg: "bg-emerald-500/10" },
  exam:     { icon: GraduationCap, color: "text-violet-400",  bg: "bg-violet-500/10" },
  explore:  { icon: Sparkles,      color: "text-pink-400",    bg: "bg-pink-500/10" },
};

function TaskIcon({ type }: { type: string }) {
  const cfg = TASK_CONFIG[type] ?? TASK_CONFIG.study;
  const Icon = cfg.icon;
  return (
    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}>
      <Icon className={`h-3.5 w-3.5 ${cfg.color}`} />
    </div>
  );
}

export default function StudyPlanPage() {
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [duration, setDuration] = useState(7);
  const [isGenerating, setIsGenerating] = useState(false);
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/study-plan")
      .then((r) => r.json())
      .then((d) => {
        if (d && d.id) setPlan(d);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  async function handleGenerate() {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days: duration }),
      });
      const newPlan = await res.json();
      setPlan(newPlan);
      setCompleted(new Set());
    } catch {
      /* swallow */
    } finally {
      setIsGenerating(false);
    }
  }

  function toggleTask(key: string) {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <Skeleton className="mb-8 h-10 w-48 bg-white/5" />
          <Skeleton className="mb-6 h-36 w-full rounded-2xl bg-white/5" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40 w-full rounded-2xl bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="relative z-10 mx-auto max-w-4xl px-6 py-12">
        {/* Header */}
        <div className="glass rounded-2xl px-6 py-5 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button
                variant="ghost"
                size="icon"
                className="text-white/40 hover:text-white/80 hover:bg-white/[0.06]"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-white/90 flex items-center gap-2">
                <CalendarDays className="h-6 w-6 text-violet-400" />
                Study Plan
              </h1>
              <p className="mt-1 text-sm text-white/40">
                AI-powered daily study schedules
              </p>
            </div>
          </div>
        </div>

        {/* Generate Plan */}
        <div className="glass-md rounded-2xl p-6 mb-8">
          <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-violet-400" />
            Generate Plan
          </h2>

          <p className="text-sm text-white/40 mb-3">Duration</p>
          <div className="flex flex-wrap gap-2 mb-5">
            {DURATION_OPTIONS.map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                disabled={isGenerating}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  duration === d
                    ? "bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/40"
                    : "glass text-white/50 hover:text-white/70 hover:bg-white/[0.06]"
                }`}
              >
                {d} days
              </button>
            ))}
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="gap-2 bg-violet-500/80 text-white hover:bg-violet-500/90 disabled:opacity-40"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Plan
              </>
            )}
          </Button>
        </div>

        {/* Plan Display */}
        {!plan ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center text-center">
            <CalendarDays className="mb-4 h-12 w-12 text-white/10" />
            <p className="text-sm text-white/40 mb-1">No study plan yet</p>
            <p className="text-xs text-white/25">
              Pick a duration and generate a personalized daily schedule.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="mb-2">
              <h3 className="text-lg font-semibold text-white/90">
                {plan.title}
              </h3>
              <p className="text-xs text-white/35 mt-1">
                {plan.durationDays} days · Started{" "}
                {new Date(plan.startDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>

            {[...plan.goals]
              .sort((a, b) => a.day - b.day)
              .map((dayPlan) => (
                <div key={dayPlan.day} className="glass-card rounded-2xl p-5">
                  <h4 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/15 text-xs font-bold text-violet-400 tabular-nums">
                      {dayPlan.day}
                    </span>
                    Day {dayPlan.day}
                  </h4>

                  <div className="space-y-2">
                    {dayPlan.tasks.map((task, tIdx) => {
                      const key = `${dayPlan.day}-${tIdx}`;
                      const done = completed.has(key);
                      return (
                        <button
                          key={key}
                          onClick={() => toggleTask(key)}
                          className={`w-full text-left glass rounded-xl px-4 py-3 flex items-center gap-3 transition-all ${
                            done ? "opacity-50" : "hover:bg-white/[0.04]"
                          }`}
                        >
                          <div
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              done
                                ? "border-violet-500/50 bg-violet-500/20"
                                : "border-white/10 bg-white/[0.03]"
                            }`}
                          >
                            {done && (
                              <Check className="h-3 w-3 text-violet-400" />
                            )}
                          </div>
                          <TaskIcon type={task.type} />
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm ${
                                done
                                  ? "text-white/40 line-through"
                                  : "text-white/80"
                              }`}
                            >
                              {task.description}
                            </p>
                            <p className="text-xs text-white/30 mt-0.5">
                              {task.topicTitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        )}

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
