"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  BrainCircuit,
  Check,
  RotateCcw,
  Sparkles,
  Layers,
  Flame,
} from "lucide-react";
import { useGamification } from "@/components/gamification-provider";

interface ReviewCard {
  id: string;
  front: string;
  back: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  lessonTitle: string;
  sectionTitle: string;
  topicId: string;
  topicTitle: string;
}

interface ReviewData {
  cards: ReviewCard[];
  totalDue: number;
  totalCards: number;
  reviewedToday: number;
}

const QUALITY_BUTTONS = [
  { quality: 1, label: "Again", color: "border-red-400/50 text-red-400 hover:bg-red-500/10" },
  { quality: 3, label: "Hard", color: "border-orange-400/50 text-orange-400 hover:bg-orange-500/10" },
  { quality: 4, label: "Good", color: "border-green-400/50 text-green-400 hover:bg-green-500/10" },
  { quality: 5, label: "Easy", color: "border-blue-400/50 text-blue-400 hover:bg-blue-500/10" },
];

export default function ReviewPage() {
  const { awardXp } = useGamification();
  const [data, setData] = useState<ReviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [sessionComplete, setSessionComplete] = useState(false);

  const loadCards = useCallback(async () => {
    try {
      const res = await fetch("/api/flashcards/review");
      if (res.ok) {
        const d = await res.json();
        setData(d);
        if (d.cards.length === 0) setSessionComplete(true);
      }
    } catch {
      /* ignore */
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  async function handleReview(quality: number) {
    if (!data || currentIndex >= data.cards.length) return;
    const card = data.cards[currentIndex];
    setIsSubmitting(true);

    try {
      await fetch("/api/flashcards/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flashcardId: card.id, quality }),
      });

      awardXp("flashcard_review", card.id);
      setReviewedCount((c) => c + 1);
      setIsFlipped(false);

      if (currentIndex + 1 >= data.cards.length) {
        setSessionComplete(true);
      } else {
        setCurrentIndex((i) => i + 1);
      }
    } catch {
      /* ignore */
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-2xl px-6 py-12">
          <Skeleton className="mb-8 h-10 w-48 bg-white/5" />
          <Skeleton className="h-64 w-full rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  const currentCard = data?.cards[currentIndex];
  const totalInSession = data?.cards.length ?? 0;
  const progress = totalInSession > 0 ? (reviewedCount / totalInSession) * 100 : 0;

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <div className="mb-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
        </div>

        <div className="glass rounded-2xl px-6 py-5 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-violet-400" />
            <h1 className="text-2xl font-semibold text-white/90">
              Daily Review
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-white/30" />
              <span className="text-sm text-white/50">
                {data?.totalDue ?? 0} due
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400/60" />
              <span className="text-sm text-white/50">
                {(data?.reviewedToday ?? 0) + reviewedCount} today
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        {!sessionComplete && totalInSession > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs text-white/30 mb-2">
              <span>
                {reviewedCount} / {totalInSession} cards
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-400/60 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {sessionComplete ? (
          <div className="glass-md rounded-2xl p-12 text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                <Check className="h-8 w-8 text-green-400" />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-white/90 mb-2">
              {reviewedCount === 0
                ? "No cards due for review"
                : "Session Complete!"}
            </h2>
            <p className="text-sm text-white/40 mb-6">
              {reviewedCount === 0
                ? "Generate flashcards from your lessons to start reviewing."
                : `You reviewed ${reviewedCount} card${reviewedCount === 1 ? "" : "s"}. Great work!`}
            </p>
            <div className="flex justify-center gap-3">
              <Link href="/dashboard">
                <Button className="glass gap-2 text-white/70 hover:text-white/90">
                  <ArrowLeft className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              {reviewedCount > 0 && (
                <Button
                  onClick={() => {
                    setSessionComplete(false);
                    setCurrentIndex(0);
                    setReviewedCount(0);
                    setIsLoading(true);
                    loadCards();
                  }}
                  className="glass gap-2 text-white/70 hover:text-white/90"
                >
                  <RotateCcw className="h-4 w-4" />
                  Check for More
                </Button>
              )}
            </div>
          </div>
        ) : currentCard ? (
          <div>
            {/* Topic/lesson context */}
            <div className="mb-4 text-center">
              <span className="text-xs text-white/25">
                {currentCard.topicTitle} → {currentCard.sectionTitle} →{" "}
                {currentCard.lessonTitle}
              </span>
            </div>

            {/* Card */}
            <div
              onClick={() => !isFlipped && setIsFlipped(true)}
              className={`glass-md rounded-2xl p-8 min-h-[250px] flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
                !isFlipped ? "hover:bg-white/[0.07]" : ""
              }`}
            >
              {!isFlipped ? (
                <>
                  <p className="text-lg text-white/90 leading-relaxed max-w-lg">
                    {currentCard.front}
                  </p>
                  <p className="mt-6 text-xs text-white/20">
                    Tap to reveal answer
                  </p>
                </>
              ) : (
                <div className="animate-in fade-in duration-300 w-full">
                  <div className="mb-4 text-xs text-violet-400/60 uppercase tracking-wider font-medium">
                    Answer
                  </div>
                  <p className="text-base text-white/80 leading-relaxed max-w-lg mx-auto">
                    {currentCard.back}
                  </p>
                </div>
              )}
            </div>

            {/* Rating buttons */}
            {isFlipped && (
              <div className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-center text-xs text-white/25 mb-3">
                  How well did you know this?
                </p>
                <div className="flex justify-center gap-3">
                  {QUALITY_BUTTONS.map((btn) => (
                    <button
                      key={btn.quality}
                      onClick={() => handleReview(btn.quality)}
                      disabled={isSubmitting}
                      className={`rounded-xl border px-5 py-2.5 text-sm font-medium backdrop-blur-sm bg-black/20 transition-colors disabled:opacity-30 ${btn.color}`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="glass-md rounded-2xl p-12 text-center">
            <Sparkles className="mx-auto mb-4 h-12 w-12 text-white/10" />
            <p className="text-sm text-white/40">
              No flashcards yet. Generate them from your lessons!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
