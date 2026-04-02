"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { GraduationCap, Loader2, Send, RotateCcw, CheckCircle, AlertCircle } from "lucide-react";

interface TeachBackProps {
  lessonId: string;
  lessonTitle: string;
}

interface Evaluation {
  score: number;
  feedback: string;
  corrections: string[];
  encouragement: string;
}

export function TeachBack({ lessonId, lessonTitle }: TeachBackProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit() {
    if (!explanation.trim()) return;
    setIsLoading(true);

    try {
      const res = await fetch(`/api/lessons/${lessonId}/teach-back`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ explanation: explanation.trim() }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setEvaluation(data);
    } catch {
      setEvaluation({
        score: 0,
        feedback: "Could not evaluate your explanation. Please try again.",
        corrections: [],
        encouragement: "",
      });
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setExplanation("");
    setEvaluation(null);
  }

  const scoreColor =
    (evaluation?.score ?? 0) >= 80
      ? "text-emerald-400 border-emerald-400/30 bg-emerald-500/10"
      : (evaluation?.score ?? 0) >= 50
        ? "text-amber-400 border-amber-400/30 bg-amber-500/10"
        : "text-red-400 border-red-400/30 bg-red-500/10";

  return (
    <div className="mt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-xs text-white/35 hover:text-violet-400 transition-colors"
      >
        <GraduationCap className="h-3.5 w-3.5" />
        {isOpen ? "Hide Teach-Back" : "Teach this concept back"}
      </button>

      {isOpen && (
        <div className="mt-3 glass-md rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-4">
            <p className="text-sm text-white/60 mb-3">
              Explain <span className="text-violet-400 font-medium">&ldquo;{lessonTitle}&rdquo;</span> in
              your own words as if teaching it to someone else. The AI will evaluate
              your understanding.
            </p>

            {!evaluation ? (
              <>
                <Textarea
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Explain the concept in your own words..."
                  className="glass-input min-h-[100px] resize-y text-sm mb-3"
                  disabled={isLoading}
                />
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading || !explanation.trim()}
                  size="sm"
                  className="gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
                >
                  {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Evaluate
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                {/* Score */}
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border text-lg font-bold ${scoreColor}`}
                  >
                    {evaluation.score}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/80">
                      Understanding Score
                    </p>
                    <p className="text-xs text-white/35">
                      {evaluation.score >= 80
                        ? "Excellent grasp!"
                        : evaluation.score >= 50
                          ? "Good start, some gaps"
                          : "Needs more review"}
                    </p>
                  </div>
                </div>

                {/* Feedback */}
                <div className="glass rounded-lg p-3">
                  <div className="prose prose-invert prose-sm max-w-none text-white/70 [&_p]:mb-1 [&_p]:mt-0">
                    <ReactMarkdown>{evaluation.feedback}</ReactMarkdown>
                  </div>
                </div>

                {/* Corrections */}
                {evaluation.corrections.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-white/50 flex items-center gap-1.5">
                      <AlertCircle className="h-3 w-3 text-amber-400" />
                      Areas to Improve
                    </p>
                    {evaluation.corrections.map((c, i) => (
                      <div
                        key={i}
                        className="glass rounded-lg px-3 py-2 text-sm text-white/60 border-l-2 border-amber-400/30"
                      >
                        {c}
                      </div>
                    ))}
                  </div>
                )}

                {/* Encouragement */}
                {evaluation.encouragement && (
                  <div className="flex items-start gap-2 glass rounded-lg px-3 py-2 border-l-2 border-emerald-400/30">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <p className="text-sm text-white/60">{evaluation.encouragement}</p>
                  </div>
                )}

                <Button
                  onClick={handleReset}
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-white/40 hover:text-white/70"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try Again
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
