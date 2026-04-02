"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MasteryBadge } from "@/components/mastery-badge";
import { ArrowRight, BarChart3, BookOpen, Plus, Sparkles } from "lucide-react";
import { UserNav } from "@/components/user-nav";

interface TopicProfile {
  latestMasteryScore: number;
  activeCourseId: string | null;
}

interface Topic {
  id: string;
  rawPrompt: string;
  normalizedTitle: string | null;
  status: string;
  createdAt: string;
  topicProfile: TopicProfile | null;
  courses?: { versionNumber: number }[];
}

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/topics")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setTopics(data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="ambient-bg min-h-screen bg-[#06060b]">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <Skeleton className="mb-2 h-8 w-64 bg-white/5" />
          <Skeleton className="mb-8 h-5 w-40 bg-white/5" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-2xl bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ambient-bg min-h-screen bg-[#06060b]">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="glass mb-8 flex items-center justify-between rounded-2xl px-6 py-5">
          <div>
            <h1 className="text-2xl font-semibold text-white/90">
              Your Learning Topics
            </h1>
            <p className="mt-1 text-sm text-white/40">
              {topics.length} {topics.length === 1 ? "topic" : "topics"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button className="gap-2 bg-violet-500/80 text-white hover:bg-violet-500/90">
                <Plus className="h-4 w-4" />
                Learn Something New
              </Button>
            </Link>
            <UserNav />
          </div>
        </div>

        {topics.length === 0 ? (
          <div className="glass-md flex flex-col items-center justify-center rounded-2xl py-24">
            <Sparkles className="mb-4 h-12 w-12 text-violet-400/30" />
            <h2 className="mb-2 text-lg font-medium text-white/90">
              Start your learning journey
            </h2>
            <p className="mb-6 text-sm text-white/40">
              Tell us what you want to learn and we&apos;ll build a personalized course.
            </p>
            <Link href="/">
              <Button className="gap-2 bg-violet-500/80 text-white hover:bg-violet-500/90">
                <Plus className="h-4 w-4" />
                Get Started
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => {
              const title = topic.normalizedTitle || topic.rawPrompt;
              const mastery = topic.topicProfile?.latestMasteryScore ?? 0;
              const courseCount = topic.courses?.length ?? 0;
              const lastStudied = new Date(topic.createdAt).toLocaleDateString(
                "en-US",
                { month: "short", day: "numeric", year: "numeric" }
              );

              return (
                <Card
                  key={topic.id}
                  className="glass-card group rounded-2xl border-0 transition-all"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base leading-tight text-white/90">
                        {title}
                      </CardTitle>
                      <MasteryBadge score={mastery} size="sm" />
                    </div>
                    <CardDescription className="text-xs text-white/35">
                      Last studied {lastStudied}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="flex items-center gap-2">
                      {courseCount > 0 && (
                        <Badge
                          variant="secondary"
                          className="border-0 bg-white/[0.06] text-xs text-white/60 hover:bg-white/[0.1]"
                        >
                          <BookOpen className="mr-1 h-3 w-3" />v{courseCount}
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className="border-white/[0.08] bg-white/[0.04] text-xs capitalize text-white/50"
                      >
                        {topic.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </CardContent>
                  <CardFooter className="gap-2">
                    <Link href={`/learn/${topic.id}`} className="flex-1">
                      <Button
                        variant="secondary"
                        className="glass w-full gap-2 border-white/[0.08] bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white/90"
                        size="sm"
                      >
                        Resume
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <Link href={`/analytics/${topic.id}`}>
                      <Button
                        variant="secondary"
                        className="glass border-white/[0.08] bg-white/[0.04] text-white/50 hover:bg-white/[0.08] hover:text-violet-400"
                        size="sm"
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
