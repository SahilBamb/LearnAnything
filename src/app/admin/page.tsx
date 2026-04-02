"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Shield,
  Activity,
  Users,
  BookOpen,
  FileText,
  Layers,
  Zap,
  MessageSquare,
  Database,
} from "lucide-react";

interface HealthData {
  status: string;
  timestamp: string;
  uptime: number;
  database: { status: string; latencyMs: number };
  counts: { users: number; topics: number };
  version: string;
}

interface AdminStats {
  totalUsers: number;
  totalTopics: number;
  totalCourses: number;
  totalLessons: number;
  totalFlashcards: number;
  totalXpAwarded: number;
  totalReviews: number;
  totalGroups: number;
  totalPosts: number;
  recentUsers: {
    id: string;
    name: string | null;
    email: string;
    createdAt: string;
    level: number;
    totalXp: number;
  }[];
}

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

export default function AdminDashboardPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => {})
      .finally(() => setHealthLoading(false));

    fetch("/api/admin/stats")
      .then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      })
      .then((d) => setStats(d))
      .catch(() => setStatsError(true))
      .finally(() => setStatsLoading(false));
  }, []);

  const isLoading = healthLoading && statsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="relative z-10 mx-auto max-w-6xl px-6 py-12">
          <Skeleton className="mb-2 h-8 w-40 bg-white/5" />
          <Skeleton className="mb-8 h-5 w-64 bg-white/5" />
          <Skeleton className="mb-6 h-36 w-full rounded-2xl bg-white/5" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl bg-white/5" />
            ))}
          </div>
          <Skeleton className="mt-8 h-72 w-full rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  const statCards = stats
    ? [
        { label: "Users", value: stats.totalUsers, icon: Users, color: "violet" },
        { label: "Topics", value: stats.totalTopics, icon: BookOpen, color: "blue" },
        { label: "Courses", value: stats.totalCourses, icon: Layers, color: "emerald" },
        { label: "Lessons", value: stats.totalLessons, icon: FileText, color: "amber" },
        { label: "Flashcards", value: stats.totalFlashcards, icon: Database, color: "cyan" },
        { label: "XP Awarded", value: stats.totalXpAwarded, icon: Zap, color: "yellow" },
        { label: "Reviews", value: stats.totalReviews, icon: MessageSquare, color: "pink" },
        { label: "Groups", value: stats.totalGroups, icon: Users, color: "indigo" },
      ]
    : [];

  const colorMap: Record<string, { bg: string; text: string }> = {
    violet: { bg: "bg-violet-500/10", text: "text-violet-400" },
    blue: { bg: "bg-blue-500/10", text: "text-blue-400" },
    emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400" },
    amber: { bg: "bg-amber-500/10", text: "text-amber-400" },
    cyan: { bg: "bg-cyan-500/10", text: "text-cyan-400" },
    yellow: { bg: "bg-yellow-500/10", text: "text-yellow-400" },
    pink: { bg: "bg-pink-500/10", text: "text-pink-400" },
    indigo: { bg: "bg-indigo-500/10", text: "text-indigo-400" },
  };

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="relative z-10 mx-auto max-w-6xl px-6 py-12">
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
                <Shield className="h-6 w-6 text-violet-400" />
                <span className="text-gradient">Admin Dashboard</span>
              </h1>
              <p className="mt-1 text-sm text-white/40">
                Platform overview &amp; system health
              </p>
            </div>
          </div>
        </div>

        {/* System Health */}
        {healthLoading ? (
          <Skeleton className="mb-8 h-36 w-full rounded-2xl bg-white/5" />
        ) : health ? (
          <div className="glass-md rounded-2xl p-6 mb-8">
            <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-violet-400" />
              System Health
            </h2>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              <div>
                <p className="text-xs text-white/35 mb-1">Status</p>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2.5 w-2.5 rounded-full ${
                      health.status === "healthy"
                        ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"
                        : "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]"
                    }`}
                  />
                  <span className="text-sm font-medium text-white/80 capitalize">
                    {health.status}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs text-white/35 mb-1">DB Latency</p>
                <p className="text-sm font-medium text-white/80">
                  {health.database.latencyMs}ms
                  <span className="ml-1.5 text-xs text-white/30">
                    ({health.database.status})
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-white/35 mb-1">Uptime</p>
                <p className="text-sm font-medium text-white/80">
                  {formatUptime(health.uptime)}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/35 mb-1">Version</p>
                <p className="text-sm font-medium text-white/80 font-mono">
                  {health.version}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-md rounded-2xl p-6 mb-8">
            <p className="text-sm text-white/40">Health data unavailable.</p>
          </div>
        )}

        {/* Platform Stats */}
        {statsLoading ? (
          <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : statsError ? (
          <div className="glass-md rounded-2xl p-6 mb-8">
            <p className="text-sm text-white/40">Admin stats unavailable.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              const colors = colorMap[card.color];
              return (
                <div key={card.label} className="glass-card rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${colors.bg}`}
                    >
                      <Icon className={`h-4 w-4 ${colors.text}`} />
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-white tabular-nums">
                    {formatNumber(card.value)}
                  </p>
                  <p className="text-xs text-white/35 mt-1">{card.label}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Recent Users */}
        {statsLoading ? (
          <Skeleton className="h-72 w-full rounded-2xl bg-white/5" />
        ) : statsError ? null : stats && stats.recentUsers.length > 0 ? (
          <div className="glass-md rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-violet-400" />
              Recent Users
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="pb-3 text-xs font-medium text-white/35">Name</th>
                    <th className="pb-3 text-xs font-medium text-white/35">Email</th>
                    <th className="pb-3 text-xs font-medium text-white/35 text-right">Level</th>
                    <th className="pb-3 text-xs font-medium text-white/35 text-right">XP</th>
                    <th className="pb-3 text-xs font-medium text-white/35 text-right">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentUsers.slice(0, 10).map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-white/[0.04] last:border-0"
                    >
                      <td className="py-3 text-sm text-white/80">
                        {user.name || "—"}
                      </td>
                      <td className="py-3 text-sm text-white/50 font-mono text-xs">
                        {user.email}
                      </td>
                      <td className="py-3 text-sm text-white/70 text-right tabular-nums">
                        {user.level}
                      </td>
                      <td className="py-3 text-sm text-violet-400/80 text-right tabular-nums font-medium">
                        {formatNumber(user.totalXp)}
                      </td>
                      <td className="py-3 text-xs text-white/30 text-right">
                        {new Date(user.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-xs text-white/15">
            <span className="text-gradient">LearnAnything</span> — Admin Panel
          </p>
        </div>
      </div>
    </div>
  );
}
