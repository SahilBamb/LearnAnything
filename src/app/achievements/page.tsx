"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Lock, Trophy } from "lucide-react";
import { XpBar } from "@/components/xp-bar";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlockedAt?: string;
}

interface GamificationData {
  totalXp: number;
  level: number;
  currentXp: number;
  xpForCurrent: number;
  xpForNext: number;
  progressPercent: number;
  streak: number;
  longestStreak: number;
  isActiveToday: boolean;
  todayXp: number;
  achievements: {
    unlocked: Achievement[];
    locked: Achievement[];
  };
}

const colorMap: Record<string, string> = {
  violet: "border-violet-400/30 bg-violet-500/5",
  blue: "border-blue-400/30 bg-blue-500/5",
  emerald: "border-emerald-400/30 bg-emerald-500/5",
  amber: "border-amber-400/30 bg-amber-500/5",
  orange: "border-orange-400/30 bg-orange-500/5",
  yellow: "border-yellow-400/30 bg-yellow-500/5",
  pink: "border-pink-400/30 bg-pink-500/5",
  cyan: "border-cyan-400/30 bg-cyan-500/5",
};

export default function AchievementsPage() {
  const [data, setData] = useState<GamificationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gamification")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Skeleton className="mb-8 h-10 w-48 bg-white/5" />
          <Skeleton className="mb-6 h-16 w-full rounded-xl bg-white/5" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background ambient-bg">
        <p className="text-white/50">Failed to load achievements.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="relative z-10 mx-auto max-w-3xl px-6 py-12">
        <Link href="/dashboard">
          <Button
            variant="ghost"
            size="sm"
            className="mb-8 gap-2 text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Button>
        </Link>

        {/* Header */}
        <div className="glass rounded-2xl px-6 py-5 mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white/90 flex items-center gap-2">
              <Trophy className="h-6 w-6 text-amber-400" />
              Achievements
            </h1>
            <p className="mt-1 text-sm text-white/40">
              {data.achievements.unlocked.length} of{" "}
              {data.achievements.unlocked.length + data.achievements.locked.length}{" "}
              unlocked
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            {data.streak > 0 && (
              <span className="flex items-center gap-1.5 text-orange-400/80">
                <span className="text-lg">🔥</span>
                {data.streak} day streak
              </span>
            )}
          </div>
        </div>

        {/* XP Progress */}
        <div className="mb-8">
          <XpBar />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="glass-card rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white tabular-nums">
              {data.totalXp.toLocaleString()}
            </p>
            <p className="text-xs text-white/30 mt-1">Total XP</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white tabular-nums">
              {data.longestStreak}
            </p>
            <p className="text-xs text-white/30 mt-1">Longest Streak</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white tabular-nums">
              {data.todayXp}
            </p>
            <p className="text-xs text-white/30 mt-1">XP Today</p>
          </div>
        </div>

        {/* Unlocked */}
        {data.achievements.unlocked.length > 0 && (
          <div className="mb-8">
            <h2 className="text-base font-semibold text-white/70 mb-4">
              Unlocked
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {data.achievements.unlocked.map((ach) => (
                <div
                  key={ach.id}
                  className={`glass-card rounded-xl p-4 border ${
                    colorMap[ach.color || "violet"] || colorMap.violet
                  } transition-all hover:scale-[1.02]`}
                >
                  <div className="text-2xl mb-2">{ach.icon}</div>
                  <p className="text-sm font-semibold text-white/90">
                    {ach.title}
                  </p>
                  <p className="text-xs text-white/40 mt-0.5">
                    {ach.description}
                  </p>
                  {ach.unlockedAt && (
                    <p className="text-[10px] text-white/20 mt-2">
                      {new Date(ach.unlockedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Locked */}
        {data.achievements.locked.length > 0 && (
          <div>
            <h2 className="text-base font-semibold text-white/40 mb-4 flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Locked
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {data.achievements.locked.map((ach) => (
                <div
                  key={ach.id}
                  className="glass rounded-xl p-4 opacity-40"
                >
                  <div className="text-2xl mb-2 grayscale">{ach.icon}</div>
                  <p className="text-sm font-semibold text-white/50">
                    {ach.title}
                  </p>
                  <p className="text-xs text-white/25 mt-0.5">
                    {ach.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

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
