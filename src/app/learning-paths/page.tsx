"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Compass,
  Plus,
  Loader2,
  ChevronRight,
  Circle,
} from "lucide-react";

interface PathTopic {
  title: string;
  description: string;
  order: number;
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  topics: PathTopic[];
  status: string;
  createdAt: string;
}

export default function LearningPathsPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [goal, setGoal] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetch("/api/learning-paths")
      .then((r) => r.json())
      .then((d) => setPaths(d.paths ?? []))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  async function handleGenerate() {
    if (!goal.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const res = await fetch("/api/learning-paths", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: goal.trim() }),
      });
      const newPath = await res.json();
      setPaths((prev) => [newPath, ...prev]);
      setGoal("");
    } catch {
      /* swallow */
    } finally {
      setIsGenerating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <Skeleton className="mb-8 h-10 w-56 bg-white/5" />
          <Skeleton className="mb-6 h-44 w-full rounded-2xl bg-white/5" />
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-52 w-full rounded-2xl bg-white/5" />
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
                <Compass className="h-6 w-6 text-violet-400" />
                Learning Paths
              </h1>
              <p className="mt-1 text-sm text-white/40">
                AI-generated roadmaps for your goals
              </p>
            </div>
          </div>
        </div>

        {/* Create New Path */}
        <div className="glass-md rounded-2xl p-6 mb-8">
          <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-violet-400" />
            Create New Path
          </h2>
          <Textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="Describe your learning goal — e.g. &quot;I want to become a data scientist&quot;"
            className="glass-input rounded-xl text-white/80 placeholder:text-white/25 mb-4 min-h-24 resize-none"
            disabled={isGenerating}
          />
          <Button
            onClick={handleGenerate}
            disabled={!goal.trim() || isGenerating}
            className="gap-2 bg-violet-500/80 text-white hover:bg-violet-500/90 disabled:opacity-40"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Compass className="h-4 w-4" />
                Generate Path
              </>
            )}
          </Button>
        </div>

        {/* Path List */}
        {paths.length === 0 ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center text-center">
            <Compass className="mb-4 h-12 w-12 text-white/10" />
            <p className="text-sm text-white/40 mb-1">No learning paths yet</p>
            <p className="text-xs text-white/25">
              Describe a goal above and let AI generate a roadmap for you.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {paths.map((path) => (
              <div key={path.id} className="glass-md rounded-2xl p-6">
                <div className="mb-5">
                  <h3 className="text-lg font-semibold text-white/90">
                    {path.title}
                  </h3>
                  <p className="mt-1 text-sm text-white/40">
                    {path.description}
                  </p>
                </div>

                {/* Vertical timeline */}
                <div className="relative ml-4">
                  <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-violet-500/40 via-violet-500/20 to-transparent" />

                  <div className="space-y-5">
                    {[...path.topics]
                      .sort((a, b) => a.order - b.order)
                      .map((topic, idx) => (
                        <div key={idx} className="relative flex gap-4">
                          <div className="relative z-10 mt-1 flex h-4 w-4 shrink-0 items-center justify-center">
                            <Circle className="h-3.5 w-3.5 fill-violet-500/30 text-violet-400" />
                          </div>
                          <div className="glass rounded-xl px-4 py-3 flex-1 flex items-center justify-between group">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-white/80">
                                <span className="text-violet-400/70 mr-2 tabular-nums">
                                  {idx + 1}.
                                </span>
                                {topic.title}
                              </p>
                              <p className="mt-0.5 text-xs text-white/35 line-clamp-2">
                                {topic.description}
                              </p>
                            </div>
                            <Link href="/">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="ml-3 shrink-0 gap-1 text-violet-400/70 hover:text-violet-400 hover:bg-violet-500/10"
                              >
                                Start
                                <ChevronRight className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))}
                  </div>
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
