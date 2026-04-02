"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { MasteryBadge } from "@/components/mastery-badge";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  BookOpen,
  Calendar,
  Target,
  BrainCircuit,
  BarChart3,
} from "lucide-react";

interface TimelineEntry {
  id: string;
  date: string;
  score: number;
  breadth: number;
  depth: number;
  confidence: number;
  source: string;
}

interface CourseEntry {
  id: string;
  version: number;
  title: string;
  status: string;
  date: string;
}

interface AnalyticsData {
  topicId: string;
  title: string;
  currentMastery: number;
  breadth: number;
  depth: number;
  confidence: number;
  totalImprovement: number;
  totalCourses: number;
  startedAt: string;
  timeline: TimelineEntry[];
  courses: CourseEntry[];
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function daysSince(iso: string): number {
  const start = new Date(iso).getTime();
  const now = Date.now();
  return Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; dataKey: string; color: string }[];
  label?: string;
}) {
  if (!active || !payload || !label) return null;

  return (
    <div className="glass-strong rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs text-white/50 mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-white/70 capitalize">
            {entry.dataKey}:
          </span>
          <span className="text-xs font-semibold text-white">
            {entry.value}%
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = use(params);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeChart, setActiveChart] = useState<"mastery" | "breakdown">(
    "mastery"
  );

  useEffect(() => {
    fetch(`/api/topics/${topicId}/analytics`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [topicId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <Skeleton className="mb-2 h-8 w-64 bg-white/5" />
          <Skeleton className="mb-8 h-5 w-40 bg-white/5" />
          <Skeleton className="h-80 w-full rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background ambient-bg">
        <div className="text-center">
          <p className="text-white/60">Failed to load analytics.</p>
          <Link
            href="/topics"
            className="mt-4 inline-block text-sm text-violet-400 hover:text-violet-300"
          >
            Back to Topics
          </Link>
        </div>
      </div>
    );
  }

  const chartData = data.timeline.map((entry) => ({
    ...entry,
    label: formatDate(entry.date),
    fullDate: formatFullDate(entry.date),
  }));

  const courseMarkers = data.courses
    .map((course) => {
      const matchingEntry = data.timeline.find((t) => {
        const tDate = new Date(t.date).getTime();
        const cDate = new Date(course.date).getTime();
        return Math.abs(tDate - cDate) < 60000;
      });
      return matchingEntry
        ? { ...course, label: formatDate(course.date) }
        : null;
    })
    .filter(Boolean);

  const daysLearning = daysSince(data.startedAt);
  const improvementPerDay =
    daysLearning > 0
      ? (data.totalImprovement / daysLearning).toFixed(1)
      : "0";

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Header */}
        <div className="mb-2">
          <Link
            href={`/learn/${topicId}`}
            className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Learning
          </Link>
        </div>

        <div className="glass rounded-2xl px-6 py-5 mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="h-5 w-5 text-violet-400" />
              <h1 className="text-2xl font-semibold text-white/90">
                Analytics
              </h1>
            </div>
            <p className="text-sm text-white/40">{data.title}</p>
          </div>
          <MasteryBadge score={data.currentMastery} size="lg" />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-500/10">
                <Target className="h-3.5 w-3.5 text-violet-400" />
              </div>
              <span className="text-xs text-white/40">Current Mastery</span>
            </div>
            <p className="text-2xl font-bold text-white tabular-nums">
              {data.currentMastery}%
            </p>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500/10">
                {data.totalImprovement >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5 text-green-400" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 text-red-400" />
                )}
              </div>
              <span className="text-xs text-white/40">Total Growth</span>
            </div>
            <p className="text-2xl font-bold text-white tabular-nums">
              {data.totalImprovement >= 0 ? "+" : ""}
              {data.totalImprovement}%
            </p>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500/10">
                <BookOpen className="h-3.5 w-3.5 text-blue-400" />
              </div>
              <span className="text-xs text-white/40">Courses</span>
            </div>
            <p className="text-2xl font-bold text-white tabular-nums">
              {data.totalCourses}
            </p>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/10">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <span className="text-xs text-white/40">Learning Days</span>
            </div>
            <p className="text-2xl font-bold text-white tabular-nums">
              {daysLearning}
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="glass-md rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-violet-400" />
              <h2 className="text-base font-semibold text-white/90">
                Mastery Over Time
              </h2>
            </div>
            <div className="flex gap-1 glass rounded-lg p-1">
              <button
                onClick={() => setActiveChart("mastery")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeChart === "mastery"
                    ? "bg-violet-500/20 text-violet-400"
                    : "text-white/40 hover:text-white/60"
                }`}
              >
                Overall
              </button>
              <button
                onClick={() => setActiveChart("breakdown")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeChart === "breakdown"
                    ? "bg-violet-500/20 text-violet-400"
                    : "text-white/40 hover:text-white/60"
                }`}
              >
                Breakdown
              </button>
            </div>
          </div>

          {chartData.length < 2 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <BarChart3 className="mb-4 h-12 w-12 text-white/10" />
              <p className="text-sm text-white/40">
                Complete more assessments to see your mastery trend.
              </p>
              <p className="mt-1 text-xs text-white/25">
                Data points appear after each diagnostic and final exam.
              </p>
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {activeChart === "mastery" ? (
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="masteryGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#a78bfa"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="100%"
                          stopColor="#a78bfa"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.04)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                      axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ stroke: "rgba(167,139,250,0.2)" }}
                    />
                    {courseMarkers.map((marker) =>
                      marker ? (
                        <ReferenceLine
                          key={marker.id}
                          x={marker.label}
                          stroke="rgba(255,255,255,0.1)"
                          strokeDasharray="4 4"
                          label={{
                            value: `v${marker.version}`,
                            position: "top",
                            fill: "rgba(255,255,255,0.3)",
                            fontSize: 10,
                          }}
                        />
                      ) : null
                    )}
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#a78bfa"
                      strokeWidth={2.5}
                      fill="url(#masteryGradient)"
                      dot={{
                        fill: "#a78bfa",
                        stroke: "#06060b",
                        strokeWidth: 2,
                        r: 5,
                      }}
                      activeDot={{
                        fill: "#c4b5fd",
                        stroke: "#a78bfa",
                        strokeWidth: 2,
                        r: 7,
                      }}
                    />
                  </AreaChart>
                ) : (
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="breadthGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#60a5fa"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor="#60a5fa"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                      <linearGradient
                        id="depthGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#34d399"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor="#34d399"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                      <linearGradient
                        id="confidenceGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#fbbf24"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor="#fbbf24"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.04)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                      axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ stroke: "rgba(167,139,250,0.2)" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="breadth"
                      stroke="#60a5fa"
                      strokeWidth={2}
                      fill="url(#breadthGradient)"
                      dot={{
                        fill: "#60a5fa",
                        stroke: "#06060b",
                        strokeWidth: 2,
                        r: 4,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="depth"
                      stroke="#34d399"
                      strokeWidth={2}
                      fill="url(#depthGradient)"
                      dot={{
                        fill: "#34d399",
                        stroke: "#06060b",
                        strokeWidth: 2,
                        r: 4,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="confidence"
                      stroke="#fbbf24"
                      strokeWidth={2}
                      fill="url(#confidenceGradient)"
                      dot={{
                        fill: "#fbbf24",
                        stroke: "#06060b",
                        strokeWidth: 2,
                        r: 4,
                      }}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          )}

          {/* Chart legend */}
          {chartData.length >= 2 && (
            <div className="mt-4 flex justify-center gap-6">
              {activeChart === "mastery" ? (
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-violet-400" />
                  <span className="text-xs text-white/40">Mastery Score</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-400" />
                    <span className="text-xs text-white/40">Breadth</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-xs text-white/40">Depth</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="text-xs text-white/40">Confidence</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Sub-score detail cards */}
        <div className="grid gap-4 sm:grid-cols-3 mb-8">
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-white/70">
                Breadth
              </span>
              <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                Coverage
              </span>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums mb-1">
              {data.breadth}
            </p>
            <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-400 transition-all duration-1000"
                style={{ width: `${data.breadth}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-white/30">
              How much of the topic space you&apos;ve covered
            </p>
          </div>

          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-white/70">Depth</span>
              <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                Understanding
              </span>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums mb-1">
              {data.depth}
            </p>
            <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-1000"
                style={{ width: `${data.depth}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-white/30">
              How well you can explain and apply concepts
            </p>
          </div>

          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-white/70">
                Confidence
              </span>
              <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                Consistency
              </span>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums mb-1">
              {data.confidence}
            </p>
            <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-1000"
                style={{ width: `${data.confidence}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-white/30">
              How stable and repeatable your performance is
            </p>
          </div>
        </div>

        {/* Course history timeline */}
        {data.courses.length > 0 && (
          <div className="glass-md rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-violet-400" />
              Course History
            </h2>
            <div className="relative">
              <div className="absolute left-3 top-0 bottom-0 w-px bg-white/5" />
              <div className="space-y-4">
                {data.courses.map((course) => {
                  const matchingScore = data.timeline.find((t) => {
                    const tDate = new Date(t.date).getTime();
                    const cDate = new Date(course.date).getTime();
                    return Math.abs(tDate - cDate) < 60000;
                  });
                  return (
                    <div key={course.id} className="relative flex gap-4 pl-7">
                      <div className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-violet-400 bg-background" />
                      <div className="glass rounded-xl px-4 py-3 flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-medium text-violet-400">
                              v{course.version}
                            </span>
                            <span className="mx-2 text-white/15">·</span>
                            <span className="text-sm text-white/80">
                              {course.title}
                            </span>
                          </div>
                          {matchingScore && (
                            <span className="text-xs text-white/40">
                              Score: {matchingScore.score}%
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/30 mt-1">
                          {formatFullDate(course.date)} ·{" "}
                          <span className="capitalize">
                            {course.status.replace(/_/g, " ")}
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Improvement rate */}
        {data.timeline.length >= 2 && (
          <div className="mt-8 text-center">
            <p className="text-xs text-white/25">
              Average improvement:{" "}
              <span className="text-white/50 font-medium">
                +{improvementPerDay}% per day
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
