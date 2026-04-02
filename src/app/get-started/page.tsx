"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSteps } from "@/components/loading-steps";
import { ArrowRight, BookOpen, LayoutDashboard, Search, Send } from "lucide-react";
import Link from "next/link";
import { UserNav } from "@/components/user-nav";
import { useGamification } from "@/components/gamification-provider";

export default function Home() {
  const router = useRouter();
  const { awardXp } = useGamification();
  const [step, setStep] = useState(0);
  const [topicPrompt, setTopicPrompt] = useState("");
  const [priorKnowledge, setPriorKnowledge] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasTopics, setHasTopics] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/topics")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setHasTopics(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [step, isSubmitting]);

  function handleTopicSubmit() {
    if (!topicPrompt.trim()) return;
    setStep(1);
  }

  async function handleKnowledgeSubmit() {
    if (!priorKnowledge.trim()) return;
    setStep(2);
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicPrompt: topicPrompt.trim(),
          priorKnowledge: priorKnowledge.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create topic");
      }

      const data = await res.json();
      awardXp("topic_created", data.topicId);
      router.push(`/diagnostic/${data.topicId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsSubmitting(false);
      setStep(1);
    }
  }

  return (
    <div className="ambient-bg relative flex min-h-screen flex-col bg-[#06060b]">
      <div className="absolute right-6 top-6 z-10 flex gap-2 items-center">
        {hasTopics && (
          <>
          <button
            onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
            className="glass inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-white/30 hover:text-white/50 transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1 py-0.5 text-[10px]">
              ⌘K
            </kbd>
          </button>
          <Link href="/dashboard">
            <Button
              variant="ghost"
              size="sm"
              className="glass gap-2 text-white/50 hover:text-white/80"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          <Link href="/topics">
            <Button
              variant="ghost"
              size="sm"
              className="glass gap-2 text-white/50 hover:text-white/80"
            >
              <BookOpen className="h-4 w-4" />
              My Topics
            </Button>
          </Link>
          </>
        )}
        <UserNav />
      </div>

      <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-24">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/[0.04] blur-[100px]" />

        <div className="flex flex-col gap-6">
          {/* Assistant: What do you want to learn? */}
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both">
            <div className="glass-bubble max-w-md rounded-2xl rounded-tl-sm px-5 py-4">
              <p className="text-base text-white/90">
                What do you want to learn?
              </p>
            </div>
          </div>

          {step === 0 && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 delay-300 fill-mode-both">
              <div className="flex gap-3">
                <Textarea
                  value={topicPrompt}
                  onChange={(e) => setTopicPrompt(e.target.value)}
                  placeholder="e.g. JavaScript closures, organic chemistry, music theory..."
                  className="glass-input min-h-[80px] resize-none text-base placeholder:text-white/25"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleTopicSubmit();
                    }
                  }}
                />
                <Button
                  onClick={handleTopicSubmit}
                  disabled={!topicPrompt.trim()}
                  size="icon"
                  className="mt-auto h-10 w-10 shrink-0 bg-violet-500/80 text-white hover:bg-violet-500/90 disabled:opacity-30"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* User bubble: their topic */}
          {step >= 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both flex justify-end">
              <div className="glass-bubble-user max-w-md rounded-2xl rounded-tr-sm px-5 py-4">
                <p className="text-sm text-[#e8e8ed]">{topicPrompt}</p>
              </div>
            </div>
          )}

          {/* Assistant: What do you already know? */}
          {step >= 1 && !isSubmitting && (
            <>
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200 fill-mode-both">
                <div className="glass-bubble max-w-md rounded-2xl rounded-tl-sm px-5 py-4">
                  <p className="text-base text-white/90">
                    What do you already know about this?
                  </p>
                </div>
              </div>

              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 delay-500 fill-mode-both">
                <div className="flex gap-3">
                  <Textarea
                    value={priorKnowledge}
                    onChange={(e) => setPriorKnowledge(e.target.value)}
                    placeholder="Describe your current knowledge level, what you've studied before..."
                    className="glass-input min-h-[80px] resize-none text-base placeholder:text-white/25"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleKnowledgeSubmit();
                      }
                    }}
                  />
                  <Button
                    onClick={handleKnowledgeSubmit}
                    disabled={!priorKnowledge.trim()}
                    size="icon"
                    className="mt-auto h-10 w-10 shrink-0 bg-violet-500/80 text-white hover:bg-violet-500/90 disabled:opacity-30"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}

          {/* User bubble: their prior knowledge */}
          {step >= 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both flex justify-end">
              <div className="glass-bubble-user max-w-md rounded-2xl rounded-tr-sm px-5 py-4">
                <p className="text-sm text-[#e8e8ed]">
                  {priorKnowledge}
                </p>
              </div>
            </div>
          )}

          {/* Loading state */}
          {isSubmitting && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200 fill-mode-both">
              <div className="glass-md max-w-md rounded-2xl rounded-tl-sm px-5 py-5">
                <p className="mb-4 text-sm font-medium text-white/90">
                  Generating your diagnostic...
                </p>
                <LoadingSteps
                  steps={[
                    "Analyzing your topic...",
                    "Mapping your knowledge...",
                    "Creating your placement test...",
                  ]}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="animate-in fade-in duration-300">
              <div className="glass rounded-lg border-red-500/30 px-4 py-3">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            </div>
          )}
        </div>

        <div ref={bottomRef} />
      </div>

      <div className="pb-6 text-center">
        <p className="text-xs text-white/20">
          <span className="text-gradient">LearnAnything</span> — AI-powered adaptive learning
        </p>
      </div>
    </div>
  );
}
