"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { LoadingSteps } from "@/components/loading-steps";
import {
  AssessmentReveal,
  type AssessmentData,
} from "@/components/assessment-reveal";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { useGamification } from "@/components/gamification-provider";

interface DiagnosticQuestion {
  id: string;
  type: string;
  prompt: string;
}

interface DiagnosticData {
  id: string;
  topicId: string;
  questionsJson: string;
  status: string;
}

interface TopicData {
  id: string;
  normalizedTitle: string | null;
  rawPrompt: string;
}

export default function DiagnosticPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = use(params);
  const router = useRouter();
  const { awardXp } = useGamification();

  const [topic, setTopic] = useState<TopicData | null>(null);
  const [diagnostic, setDiagnostic] = useState<DiagnosticData | null>(null);
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [assessmentData, setAssessmentData] = useState<AssessmentData | null>(
    null
  );

  useEffect(() => {
    async function load() {
      try {
        const [topicRes, diagRes] = await Promise.all([
          fetch(`/api/topics/${topicId}`),
          fetch(`/api/topics/${topicId}/diagnostic`),
        ]);

        if (!topicRes.ok || !diagRes.ok) {
          throw new Error("Failed to load diagnostic data");
        }

        const topicData = await topicRes.json();
        const diagData = await diagRes.json();
        const parsed: DiagnosticQuestion[] = JSON.parse(
          diagData.questionsJson
        );

        setTopic(topicData);
        setDiagnostic(diagData);
        setQuestions(parsed);
      } catch {
        setError("Failed to load diagnostic. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [topicId]);

  async function handleSubmit() {
    if (!diagnostic) return;

    const unanswered = questions.filter((q) => !answers[q.id]?.trim());
    if (unanswered.length > 0) {
      setError(
        `Please answer all ${questions.length} questions before submitting.`
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/diagnostics/${diagnostic.id}/responses`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: questions.map((q) => ({
              questionId: q.id,
              answer: answers[q.id]?.trim() || "",
            })),
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit diagnostic");
      }

      const data = await res.json();
      awardXp("diagnostic_complete", diagnostic.id);

      setAssessmentData({
        type: "diagnostic",
        masteryScore: data.evaluation.estimatedMasteryScore,
        breadthScore: data.evaluation.breadthScore,
        depthScore: data.evaluation.depthScore,
        confidenceScore: data.evaluation.confidenceScore,
        strengths: data.evaluation.strengths,
        weaknesses: data.evaluation.weaknesses,
        misconceptions: data.evaluation.misconceptions,
        courseTitle: data.evaluation.courseTitle,
        courseSummary: data.evaluation.courseSummary,
        courseGoals: data.evaluation.courseGoals,
        sectionCount: data.evaluation.sectionCount,
        lessonCount: data.evaluation.lessonCount,
      });
      setIsSubmitting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
      setIsSubmitting(false);
    }
  }

  const topicTitle = topic?.normalizedTitle || topic?.rawPrompt || "Topic";

  if (assessmentData) {
    return (
      <AssessmentReveal
        data={assessmentData}
        topicTitle={topicTitle}
        onContinue={() => router.push(`/learn/${topicId}`)}
        continueLabel="Start Learning"
      />
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Skeleton className="mb-2 h-8 w-64" />
          <Skeleton className="mb-8 h-5 w-40" />
          <div className="space-y-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isSubmitting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background ambient-bg">
        <div className="glass-md rounded-2xl mx-auto max-w-md px-8 py-10 text-center">
          <h2 className="mb-6 text-xl font-semibold text-foreground">
            Processing your answers...
          </h2>
          <LoadingSteps
            steps={[
              "Evaluating your answers...",
              "Identifying strengths and gaps...",
              "Building your curriculum...",
              "Writing your lessons...",
              "Creating your final exam...",
            ]}
            intervalMs={3000}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>

        <div className="glass rounded-2xl px-6 py-5 mb-8">
          <h1 className="text-2xl font-semibold text-foreground">
            {topicTitle}
          </h1>
          <p className="mt-1 text-muted-foreground">Placement Test</p>
        </div>

        <div className="border-b border-white/5 mb-8" />

        <div className="space-y-10">
          {questions.map((question, index) => (
            <div key={question.id} className="glass-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Question {index + 1}
                </span>
                <Badge variant="secondary" className="glass text-xs capitalize border-white/10">
                  {question.type.replace(/_/g, " ")}
                </Badge>
              </div>
              <p className="text-base leading-relaxed text-foreground">
                {question.prompt}
              </p>
              <Textarea
                value={answers[question.id] || ""}
                onChange={(e) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [question.id]: e.target.value,
                  }))
                }
                placeholder="Type your answer here..."
                className="glass-input min-h-[120px] resize-y text-base"
              />
            </div>
          ))}
        </div>

        {error && (
          <div className="mt-6 glass rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <div className="mt-10 flex justify-end">
          <Button
            onClick={handleSubmit}
            size="lg"
            className="gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
            disabled={questions.length === 0}
          >
            <Send className="h-4 w-4" />
            Submit Diagnostic
          </Button>
        </div>
      </div>
    </div>
  );
}
