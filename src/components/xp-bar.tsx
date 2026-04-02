"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";

interface GamificationData {
  totalXp: number;
  level: number;
  currentXp: number;
  xpForCurrent: number;
  xpForNext: number;
  progressPercent: number;
  streak: number;
  isActiveToday: boolean;
  todayXp: number;
}

export function XpBar({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<GamificationData | null>(null);

  useEffect(() => {
    fetch("/api/gamification")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {});

    const interval = setInterval(() => {
      fetch("/api/gamification")
        .then((r) => r.json())
        .then((d) => setData(d))
        .catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!data) {
    return compact ? null : (
      <div className="h-6 w-24 rounded-full bg-white/5 animate-pulse" />
    );
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-violet-500/15 text-[10px] font-bold text-violet-400">
            {data.level}
          </div>
          <div className="w-16 h-1.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-violet-400 transition-all duration-700"
              style={{ width: `${data.progressPercent}%` }}
            />
          </div>
        </div>
        {data.streak > 0 && (
          <span className="text-[10px] text-orange-400/70 flex items-center gap-0.5">
            🔥{data.streak}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="glass rounded-xl px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-xs font-bold text-violet-400">
            {data.level}
          </div>
          <div>
            <p className="text-xs font-medium text-white/70">Level {data.level}</p>
            <p className="text-[10px] text-white/30">
              {data.totalXp.toLocaleString()} XP total
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          {data.streak > 0 && (
            <span className="flex items-center gap-1 text-orange-400/80">
              🔥 {data.streak} day{data.streak !== 1 ? "s" : ""}
            </span>
          )}
          {data.todayXp > 0 && (
            <span className="flex items-center gap-1 text-violet-400/70">
              <Zap className="h-3 w-3" />
              +{data.todayXp} today
            </span>
          )}
        </div>
      </div>
      <div className="relative h-2 rounded-full bg-white/5 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-500 to-violet-400 transition-all duration-700"
          style={{ width: `${data.progressPercent}%` }}
        />
      </div>
      <p className="text-[10px] text-white/25 mt-1.5 text-right">
        {data.currentXp} / {data.xpForNext - data.xpForCurrent} XP to level {data.level + 1}
      </p>
    </div>
  );
}
