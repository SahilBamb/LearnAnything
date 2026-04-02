"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  User,
  Mail,
  Calendar,
  BookOpen,
  BrainCircuit,
  Layers,
  ArrowLeft,
} from "lucide-react";

interface DashboardStats {
  totalTopics: number;
  averageMastery: number;
  totalLessons: number;
  totalProblems: number;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/dashboard")
        .then((r) => r.json())
        .then((d) => setStats(d))
        .catch(() => {})
        .finally(() => setStatsLoading(false));
    }
  }, [status]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-2xl px-6 py-12">
          <Skeleton className="mb-8 h-8 w-32 bg-white/5" />
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="h-24 w-24 rounded-full bg-white/5" />
            <Skeleton className="h-6 w-48 bg-white/5" />
            <Skeleton className="h-4 w-36 bg-white/5" />
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated" || !session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background ambient-bg">
        <div className="glass-md rounded-2xl p-10 text-center max-w-sm">
          <User className="mx-auto mb-4 h-10 w-10 text-white/20" />
          <p className="text-white/60 mb-6">
            Sign in to view your profile.
          </p>
          <Link href="/auth/signin">
            <Button className="bg-violet-500/80 text-white hover:bg-violet-500/90">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const user = session.user;
  const initials = (user?.name ?? "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const joinDate = (session as any).user?.createdAt
    ? new Date((session as any).user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Unknown";

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="relative z-10 mx-auto max-w-2xl px-6 py-12">
        {/* Back link */}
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

        {/* Profile header */}
        <div className="glass-md rounded-2xl p-8 flex flex-col items-center text-center">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name ?? "Avatar"}
              className="h-24 w-24 rounded-full border-2 border-violet-400/30 object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full glass-strong border-2 border-violet-400/30">
              <span className="text-2xl font-bold text-gradient">
                {initials}
              </span>
            </div>
          )}

          <h1 className="mt-5 text-2xl font-semibold text-white/90">
            {user?.name ?? "Anonymous User"}
          </h1>

          <div className="mt-3 flex flex-col items-center gap-2 text-sm text-white/40">
            <span className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" />
              {user?.email ?? "No email"}
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              Joined {joinDate}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          {statsLoading ? (
            [1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl bg-white/5" />
            ))
          ) : stats ? (
            <>
              <div className="glass-card rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/10">
                    <BookOpen className="h-4 w-4 text-violet-400" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-white tabular-nums">
                  {stats.totalTopics}
                </p>
                <p className="text-xs text-white/35 mt-1">Topics</p>
              </div>

              <div className="glass-card rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10">
                    <BrainCircuit className="h-4 w-4 text-amber-400" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-white tabular-nums">
                  {stats.averageMastery}%
                </p>
                <p className="text-xs text-white/35 mt-1">Average Mastery</p>
              </div>

              <div className="glass-card rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
                    <Layers className="h-4 w-4 text-blue-400" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-white tabular-nums">
                  {stats.totalLessons}
                </p>
                <p className="text-xs text-white/35 mt-1">Lessons Completed</p>
              </div>

              <div className="glass-card rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10">
                    <Layers className="h-4 w-4 text-emerald-400" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-white tabular-nums">
                  {stats.totalProblems}
                </p>
                <p className="text-xs text-white/35 mt-1">Practice Problems</p>
              </div>
            </>
          ) : (
            <p className="col-span-2 text-center text-sm text-white/30 py-6">
              Could not load stats.
            </p>
          )}
        </div>

        {/* Quick links */}
        <div className="mt-8 glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-3">
            Account
          </h3>
          <Link href="/settings" className="block">
            <div className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 group">
              <User className="h-4 w-4 text-violet-400" />
              <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                Settings
              </span>
            </div>
          </Link>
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
