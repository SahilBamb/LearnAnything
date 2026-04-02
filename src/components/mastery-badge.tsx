"use client";

import { cn } from "@/lib/utils";

function getMasteryGlassStyle(score: number): string {
  if (score >= 90) return "border-green-400/50 shadow-[0_0_12px_rgba(74,222,128,0.25)]";
  if (score >= 76) return "border-lime-400/50 shadow-[0_0_12px_rgba(163,230,53,0.25)]";
  if (score >= 56) return "border-yellow-400/50 shadow-[0_0_12px_rgba(250,204,21,0.25)]";
  if (score >= 31) return "border-orange-400/50 shadow-[0_0_12px_rgba(251,146,60,0.25)]";
  return "border-red-400/50 shadow-[0_0_12px_rgba(248,113,113,0.25)]";
}

export function MasteryBadge({
  score,
  size = "default",
  className,
}: {
  score: number;
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const rounded = Math.round(score);

  const sizeClasses = {
    sm: "h-7 px-3 text-xs",
    default: "h-8 px-4 text-sm",
    lg: "h-11 px-5 text-base font-semibold",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium transition-all duration-500",
        "backdrop-blur-md bg-black/40 border text-white/90",
        getMasteryGlassStyle(rounded),
        sizeClasses[size],
        className
      )}
    >
      {rounded}%
    </div>
  );
}
