"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Target,
  TrendingUp,
  Sparkles,
} from "lucide-react";

export interface AssessmentData {
  type: "diagnostic" | "final_exam";
  masteryScore: number;
  previousMastery?: number;
  masteryDelta?: number;
  breadthScore: number;
  depthScore: number;
  confidenceScore: number;
  strengths: string[];
  weaknesses: string[];
  misconceptions?: string[];
  courseTitle?: string;
  courseSummary?: string;
  courseGoals?: string[];
  sectionCount?: number;
  lessonCount?: number;
  nextCourseDirection?: string;
  nextCourseSummary?: string;
  remainingGaps?: string[];
}

interface AssessmentRevealProps {
  data: AssessmentData;
  topicTitle: string;
  onContinue: () => void;
  continueLabel?: string;
}

type RevealPhase =
  | "intro"
  | "strengths"
  | "weaknesses"
  | "misconceptions"
  | "plan"
  | "mastery";

const PHASE_DELAY = 600;

function getMasteryColor(score: number): string {
  if (score >= 90) return "text-green-400";
  if (score >= 76) return "text-lime-400";
  if (score >= 56) return "text-yellow-400";
  if (score >= 31) return "text-orange-400";
  return "text-red-400";
}

function getMasteryBgColor(score: number): string {
  if (score >= 90) return "from-green-500/20 to-green-500/5";
  if (score >= 76) return "from-lime-500/20 to-lime-500/5";
  if (score >= 56) return "from-yellow-500/20 to-yellow-500/5";
  if (score >= 31) return "from-orange-500/20 to-orange-500/5";
  return "from-red-500/20 to-red-500/5";
}

function getMasteryRingColor(score: number): string {
  if (score >= 90) return "stroke-green-400";
  if (score >= 76) return "stroke-lime-400";
  if (score >= 56) return "stroke-yellow-400";
  if (score >= 31) return "stroke-orange-400";
  return "stroke-red-400";
}

function getMasteryExplanation(score: number, type: string): string {
  if (type === "diagnostic") {
    if (score >= 80) return "You have a strong foundation in this topic. Your course will focus on advanced concepts and edge cases to push you further.";
    if (score >= 60) return "You have solid understanding of the basics. Your course will reinforce fundamentals while introducing intermediate concepts.";
    if (score >= 40) return "You have some familiarity with this topic. Your course will build from foundational concepts toward practical application.";
    if (score >= 20) return "You're just getting started with this topic. Your course is designed to build understanding from the ground up.";
    return "This is a fresh start. Your course will introduce core concepts step by step with plenty of examples.";
  }
  if (score >= 80) return "Excellent progress. You've demonstrated strong understanding across this topic.";
  if (score >= 60) return "Good progress. You've solidified your understanding of key concepts.";
  if (score >= 40) return "Steady progress. You're building a stronger foundation with each iteration.";
  return "Early progress. Each course iteration helps close gaps and build understanding.";
}

export function AssessmentReveal({
  data,
  topicTitle,
  onContinue,
  continueLabel = "Start Learning",
}: AssessmentRevealProps) {
  const [phase, setPhase] = useState<RevealPhase>("intro");
  const [revealedItems, setRevealedItems] = useState<number>(0);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [showContinue, setShowContinue] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const phases: RevealPhase[] = ["intro", "strengths", "weaknesses"];
  if (data.misconceptions && data.misconceptions.length > 0) {
    phases.push("misconceptions");
  }
  phases.push("plan", "mastery");

  const currentPhaseIndex = phases.indexOf(phase);

  function getItemsForPhase(p: RevealPhase): string[] {
    switch (p) {
      case "strengths": return data.strengths;
      case "weaknesses": return data.type === "final_exam" ? (data.remainingGaps ?? data.weaknesses) : data.weaknesses;
      case "misconceptions": return data.misconceptions ?? [];
      default: return [];
    }
  }

  const currentItems = getItemsForPhase(phase);
  const isListPhase = ["strengths", "weaknesses", "misconceptions"].includes(phase);

  useEffect(() => {
    if (phase === "intro") {
      const timer = setTimeout(() => advancePhase(), 1200);
      return () => clearTimeout(timer);
    }

    if (isListPhase && currentItems.length > 0) {
      if (revealedItems < currentItems.length) {
        const timer = setTimeout(() => {
          setRevealedItems((prev) => prev + 1);
        }, PHASE_DELAY);
        return () => clearTimeout(timer);
      } else {
        const timer = setTimeout(() => advancePhase(), 800);
        return () => clearTimeout(timer);
      }
    }

    if (phase === "plan") {
      const timer = setTimeout(() => advancePhase(), 2000);
      return () => clearTimeout(timer);
    }

    if (phase === "mastery") {
      const target = Math.round(data.masteryScore);
      const duration = 1500;
      const startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedScore(Math.round(eased * target));
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setTimeout(() => setShowContinue(true), 600);
        }
      };
      requestAnimationFrame(animate);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, revealedItems]);

  useEffect(() => {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [phase, revealedItems, showContinue]);

  function advancePhase() {
    const nextIndex = currentPhaseIndex + 1;
    if (nextIndex < phases.length) {
      setRevealedItems(0);
      setPhase(phases[nextIndex]);
    }
  }

  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div
      ref={containerRef}
      className="min-h-screen overflow-y-auto bg-background ambient-bg"
    >
      <div className="mx-auto max-w-2xl px-6 py-12">
        {/* Header */}
        <div
          className="mb-10 text-center transition-all duration-700"
          style={{ opacity: phase === "intro" ? 0.5 : 1 }}
        >
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-2">
            {data.type === "diagnostic" ? "Placement Assessment" : "Exam Results"}
          </p>
          <h1 className="text-2xl font-semibold text-white">
            {topicTitle}
          </h1>
        </div>

        <div className="space-y-8">
          {/* Strengths */}
          {currentPhaseIndex >= phases.indexOf("strengths") && data.strengths.length > 0 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm bg-green-500/10 border border-green-500/20">
                  <CheckCircle2 className="h-4 w-4 text-green-400" />
                </div>
                <h2 className="text-base font-semibold text-foreground">
                  What you got right
                </h2>
              </div>
              <div className="space-y-2.5 pl-10">
                {data.strengths.map((item, i) => {
                  const visible =
                    phase === "strengths" ? i < revealedItems : true;
                  return (
                    <div
                      key={`s-${i}`}
                      className="transition-all duration-500"
                      style={{
                        opacity: visible ? 1 : 0,
                        transform: visible
                          ? "translateY(0) translateX(0)"
                          : "translateY(8px) translateX(-4px)",
                      }}
                    >
                      <Card className="backdrop-blur-md bg-green-500/8 border-green-500/15">
                        <CardContent className="px-4 py-3">
                          <p className="text-sm text-green-300/90 leading-relaxed">
                            {item}
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Weaknesses / Gaps */}
          {currentPhaseIndex >= phases.indexOf("weaknesses") && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm bg-orange-500/10 border border-orange-500/20">
                  <AlertTriangle className="h-4 w-4 text-orange-400" />
                </div>
                <h2 className="text-base font-semibold text-foreground">
                  {data.type === "final_exam" ? "Remaining gaps" : "Areas to improve"}
                </h2>
              </div>
              <div className="space-y-2.5 pl-10">
                {(data.type === "final_exam" ? (data.remainingGaps ?? data.weaknesses) : data.weaknesses).map((item, i) => {
                  const visible =
                    phase === "weaknesses" ? i < revealedItems : true;
                  return (
                    <div
                      key={`w-${i}`}
                      className="transition-all duration-500"
                      style={{
                        opacity: visible ? 1 : 0,
                        transform: visible
                          ? "translateY(0) translateX(0)"
                          : "translateY(8px) translateX(-4px)",
                      }}
                    >
                      <Card className="backdrop-blur-md bg-orange-500/8 border-orange-500/15">
                        <CardContent className="px-4 py-3">
                          <p className="text-sm text-orange-300/90 leading-relaxed">
                            {item}
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Misconceptions */}
          {phases.includes("misconceptions") &&
            currentPhaseIndex >= phases.indexOf("misconceptions") && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm bg-red-500/10 border border-red-500/20">
                    <XCircle className="h-4 w-4 text-red-400" />
                  </div>
                  <h2 className="text-base font-semibold text-foreground">
                    Misconceptions to correct
                  </h2>
                </div>
                <div className="space-y-2.5 pl-10">
                  {(data.misconceptions ?? []).map((item, i) => {
                    const visible =
                      phase === "misconceptions" ? i < revealedItems : true;
                    return (
                      <div
                        key={`m-${i}`}
                        className="transition-all duration-500"
                        style={{
                          opacity: visible ? 1 : 0,
                          transform: visible
                            ? "translateY(0) translateX(0)"
                            : "translateY(8px) translateX(-4px)",
                        }}
                      >
                        <Card className="backdrop-blur-md bg-red-500/8 border-red-500/15">
                          <CardContent className="px-4 py-3">
                            <p className="text-sm text-red-300/90 leading-relaxed">
                              {item}
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          {/* Course Plan */}
          {currentPhaseIndex >= phases.indexOf("plan") && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Separator className="mb-8 border-white/5" />
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm bg-violet-500/10 border border-violet-500/20">
                  <BookOpen className="h-4 w-4 text-violet-400" />
                </div>
                <h2 className="text-base font-semibold text-foreground">
                  {data.type === "diagnostic" ? "Your learning plan" : "What comes next"}
                </h2>
              </div>
              <Card className="ml-10 glass-md rounded-xl">
                <CardContent className="px-5 py-4 space-y-3">
                  {data.courseTitle && (
                    <p className="font-semibold text-foreground">
                      {data.courseTitle}
                    </p>
                  )}
                  {data.courseSummary && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {data.courseSummary}
                    </p>
                  )}
                  {data.nextCourseSummary && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {data.nextCourseSummary}
                    </p>
                  )}
                  {(data.sectionCount || data.lessonCount) && (
                    <div className="flex gap-4 pt-1">
                      {data.sectionCount && (
                        <span className="text-xs text-muted-foreground/70">
                          {data.sectionCount} sections
                        </span>
                      )}
                      {data.lessonCount && (
                        <span className="text-xs text-muted-foreground/70">
                          {data.lessonCount} lessons
                        </span>
                      )}
                    </div>
                  )}
                  {data.courseGoals && data.courseGoals.length > 0 && (
                    <div className="pt-2">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Target className="h-3.5 w-3.5 text-muted-foreground/60" />
                        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60">
                          Goals
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {data.courseGoals.map((goal, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed"
                          >
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/40" />
                            {goal}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {data.nextCourseDirection && (
                    <div className="flex items-center gap-2 pt-1">
                      <TrendingUp className="h-3.5 w-3.5 text-muted-foreground/60" />
                      <span className="text-xs text-muted-foreground/60">
                        Direction:{" "}
                        <span className="capitalize text-muted-foreground">
                          {data.nextCourseDirection}
                        </span>
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Mastery Score */}
          {currentPhaseIndex >= phases.indexOf("mastery") && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <Separator className="mb-10 border-white/5" />
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center gap-2 mb-6">
                  <BrainCircuit className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
                    {data.type === "diagnostic" ? "Starting Mastery" : "Updated Mastery"}
                  </span>
                </div>

                {/* Animated circle */}
                <div className="relative mb-6">
                  <svg
                    width="180"
                    height="180"
                    viewBox="0 0 180 180"
                    className="transform -rotate-90"
                  >
                    <circle
                      cx="90"
                      cy="90"
                      r="70"
                      fill="rgba(255,255,255,0.03)"
                      stroke="currentColor"
                      strokeWidth="6"
                      className="text-white/5"
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r="70"
                      fill="none"
                      strokeWidth="6"
                      strokeLinecap="round"
                      className={getMasteryRingColor(data.masteryScore)}
                      style={{
                        strokeDasharray: circumference,
                        strokeDashoffset,
                        transition: "stroke-dashoffset 0.1s linear",
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className={`text-5xl font-bold tabular-nums ${getMasteryColor(data.masteryScore)}`}
                    >
                      {animatedScore}
                    </span>
                    <span className="text-sm text-muted-foreground mt-0.5">
                      out of 100
                    </span>
                  </div>
                </div>

                {data.masteryDelta !== undefined && data.previousMastery !== undefined && (
                  <p className="text-sm text-muted-foreground mb-4">
                    {data.masteryDelta >= 0 ? "+" : ""}
                    {Math.round(data.masteryDelta)} from previous score of{" "}
                    {Math.round(data.previousMastery)}
                  </p>
                )}

                {/* Score explanation */}
                <div className="mx-auto max-w-md glass-md rounded-xl px-6 py-4">
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {getMasteryExplanation(
                      data.masteryScore,
                      data.type
                    )}
                  </p>
                </div>

                {/* Sub-scores */}
                <div className="mt-6 flex justify-center gap-8">
                  <div className="text-center">
                    <p className="inline-flex items-center justify-center rounded-full backdrop-blur-sm bg-white/5 border border-white/10 h-8 px-3 text-lg font-semibold text-foreground tabular-nums">
                      {Math.round(data.breadthScore)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1.5">Breadth</p>
                  </div>
                  <div className="h-10 w-px bg-white/5" />
                  <div className="text-center">
                    <p className="inline-flex items-center justify-center rounded-full backdrop-blur-sm bg-white/5 border border-white/10 h-8 px-3 text-lg font-semibold text-foreground tabular-nums">
                      {Math.round(data.depthScore)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1.5">Depth</p>
                  </div>
                  <div className="h-10 w-px bg-white/5" />
                  <div className="text-center">
                    <p className="inline-flex items-center justify-center rounded-full backdrop-blur-sm bg-white/5 border border-white/10 h-8 px-3 text-lg font-semibold text-foreground tabular-nums">
                      {Math.round(data.confidenceScore)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1.5">Confidence</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Continue button */}
          {showContinue && (
            <div className="flex justify-center pt-6 pb-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <Button
                onClick={onContinue}
                size="lg"
                className="gap-2 px-8 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
              >
                {data.type === "final_exam" ? (
                  <Sparkles className="h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                {continueLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
