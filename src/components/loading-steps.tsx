"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export function LoadingSteps({
  steps,
  intervalMs = 2500,
}: {
  steps: string[];
  intervalMs?: number;
}) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (currentStep >= steps.length - 1) return;
    const timer = setTimeout(() => setCurrentStep((s) => s + 1), intervalMs);
    return () => clearTimeout(timer);
  }, [currentStep, steps.length, intervalMs]);

  return (
    <div className="glass rounded-xl p-5 flex flex-col gap-3">
      {steps.map((step, i) => {
        const isCompleted = i < currentStep;
        const isCurrent = i === currentStep;

        return (
          <div
            key={i}
            className={`flex items-center gap-3 transition-all duration-500 ${
              isCompleted ? "opacity-60" : isCurrent ? "opacity-100" : "opacity-25"
            }`}
          >
            {isCompleted ? (
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-green-500/15 blur-sm scale-150" />
                <CheckCircle2 className="relative h-5 w-5 shrink-0 text-green-400" />
              </div>
            ) : isCurrent ? (
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-sm scale-150" />
                <Loader2 className="relative h-5 w-5 shrink-0 animate-spin text-violet-400" />
              </div>
            ) : (
              <div className="h-5 w-5 shrink-0 rounded-full border border-white/10 backdrop-blur-sm bg-white/5" />
            )}
            <span
              className={`text-sm transition-all duration-500 ${
                isCompleted
                  ? "text-white/50"
                  : isCurrent
                    ? "text-white font-medium"
                    : "text-white/30"
              }`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}
