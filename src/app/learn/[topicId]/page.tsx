"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { EnhancedMarkdown } from "@/components/enhanced-markdown";
import { TeachBack } from "@/components/teach-back";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { MasteryBadge } from "@/components/mastery-badge";
import { useGamification } from "@/components/gamification-provider";
import { LoadingSteps } from "@/components/loading-steps";
import {
  AssessmentReveal,
  type AssessmentData,
} from "@/components/assessment-reveal";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  GraduationCap,
  Lightbulb,
  Menu,
  Layers,
  MessageCircle,
  Pencil,
  RefreshCw,
  Send,
  Target,
  X,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

interface Lesson {
  id: string;
  title: string;
  contentMarkdown: string;
  examplesJson: string | null;
  keyTakeawaysJson: string | null;
  orderIndex: number;
}

interface Problem {
  id: string;
  prompt: string;
  hiddenAnswer: string;
  explanation: string;
  orderIndex: number;
}

interface Section {
  id: string;
  title: string;
  description: string;
  learningObjectivesJson: string;
  lessons: Lesson[];
  problems: Problem[];
  orderIndex: number;
}

interface FinalExam {
  id: string;
  questionsJson: string;
  evaluation?: {
    score: number;
    masteryDelta: number;
    strengthsJson: string;
    remainingGapsJson: string;
    nextCourseDirection: string;
    nextCourseSummary: string;
  } | null;
}

interface Course {
  id: string;
  title: string;
  summary: string;
  versionNumber: number;
  goalsJson: string;
  status: string;
  sections: Section[];
  finalExam: FinalExam | null;
}

interface TopicProfile {
  latestMasteryScore: number;
  activeCourseId: string | null;
}

interface TopicData {
  id: string;
  rawPrompt: string;
  normalizedTitle: string | null;
  status: string;
  topicProfile: TopicProfile | null;
  courses: Course[];
}

type ViewMode =
  | { type: "section"; sectionId: string }
  | { type: "final-exam" };

export default function LearnPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = use(params);
  const router = useRouter();
  const { awardXp } = useGamification();

  const [topic, setTopic] = useState<TopicData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previousCoursesOpen, setPreviousCoursesOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode | null>(null);

  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [isSubmittingExam, setIsSubmittingExam] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);

  const [revealedProblems, setRevealedProblems] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState<Record<string, string>>({});
  const noteTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const [isGeneratingNext, setIsGeneratingNext] = useState(false);
  const [examAssessment, setExamAssessment] = useState<AssessmentData | null>(null);

  const loadTopic = useCallback(async () => {
    try {
      const res = await fetch(`/api/topics/${topicId}`);
      if (!res.ok) throw new Error("Failed to load topic");
      const data: TopicData = await res.json();
      setTopic(data);

      const activeCourseId = data.topicProfile?.activeCourseId;
      const activeCourse = data.courses.find((c) => c.id === activeCourseId);
      if (activeCourse?.sections?.length && !viewMode) {
        setViewMode({ type: "section", sectionId: activeCourse.sections[0].id });
      }
    } catch {
      setError("Failed to load topic data.");
    } finally {
      setIsLoading(false);
    }
  }, [topicId, viewMode]);

  useEffect(() => {
    loadTopic();
  }, [loadTopic]);

  const activeCourse = topic?.courses.find(
    (c) => c.id === topic.topicProfile?.activeCourseId
  );
  const previousCourses = topic?.courses.filter(
    (c) => c.id !== topic.topicProfile?.activeCourseId
  );
  const masteryScore = topic?.topicProfile?.latestMasteryScore ?? 0;
  const topicTitle = topic?.normalizedTitle || topic?.rawPrompt || "Topic";

  function getActiveSection(): Section | null {
    if (!activeCourse || viewMode?.type !== "section") return null;
    return activeCourse.sections.find((s) => s.id === viewMode.sectionId) ?? null;
  }

  function parseJson<T>(json: string | null, fallback: T): T {
    if (!json) return fallback;
    try {
      return JSON.parse(json);
    } catch {
      return fallback;
    }
  }

  function toggleProblemReveal(problemId: string) {
    setRevealedProblems((prev) => {
      const next = new Set(prev);
      if (next.has(problemId)) next.delete(problemId);
      else next.add(problemId);
      return next;
    });
  }

  function handleNoteChange(lessonId: string, content: string) {
    setNotes((prev) => ({ ...prev, [lessonId]: content }));

    if (noteTimers.current[lessonId]) {
      clearTimeout(noteTimers.current[lessonId]);
    }
    noteTimers.current[lessonId] = setTimeout(() => {
      fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, content }),
      })
        .then((res) => {
          if (res.ok) awardXp("note_taken", lessonId);
        })
        .catch(() => {});
    }, 1500);
  }

  useEffect(() => {
    if (!activeCourse) return;
    const lessonIds = activeCourse.sections.flatMap((s) =>
      s.lessons.map((l) => l.id)
    );
    lessonIds.forEach((id) => {
      fetch(`/api/notes?lessonId=${id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.content) {
            setNotes((prev) => ({ ...prev, [id]: data.content }));
          }
        })
        .catch(() => {});
    });
  }, [activeCourse]);

  async function handleExamSubmit() {
    if (!activeCourse?.finalExam) return;

    const examQuestions = parseJson<{ id: string; prompt: string }[]>(
      activeCourse.finalExam.questionsJson,
      []
    );
    const unanswered = examQuestions.filter((q) => !examAnswers[q.id]?.trim());
    if (unanswered.length > 0) {
      setExamError("Please answer all questions before submitting.");
      return;
    }

    setIsSubmittingExam(true);
    setExamError(null);

    try {
      const res = await fetch(
        `/api/final-exams/${activeCourse.finalExam.id}/responses`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: examQuestions.map((q) => ({
              questionId: q.id,
              answer: examAnswers[q.id]?.trim() || "",
            })),
          }),
        }
      );
      if (!res.ok) throw new Error("Failed to submit exam");

      const data = await res.json();
      const ev = data.evaluation;

      setExamAssessment({
        type: "final_exam",
        masteryScore: ev.updatedMasteryScore,
        previousMastery: masteryScore,
        masteryDelta: ev.masteryDelta,
        breadthScore: ev.breadthScore,
        depthScore: ev.depthScore,
        confidenceScore: ev.confidenceScore,
        strengths: ev.strengths,
        weaknesses: [],
        remainingGaps: ev.remainingGaps,
        nextCourseDirection: ev.nextCourseDirection,
        nextCourseSummary: ev.nextCourseSummary,
      });
      setIsSubmittingExam(false);
      awardXp("final_exam_complete", activeCourse.finalExam.id);
    } catch {
      setExamError("Failed to submit exam. Please try again.");
      setIsSubmittingExam(false);
    }
  }

  async function handleGenerateNextCourse() {
    setIsGeneratingNext(true);
    try {
      const res = await fetch(`/api/topics/${topicId}/next-course`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to generate next course");
      window.location.reload();
    } catch {
      setError("Failed to generate next course.");
      setIsGeneratingNext(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-background">
        <div className="w-72 border-r border-white/5 glass-sidebar p-6">
          <Skeleton className="mb-4 h-6 w-40" />
          <Skeleton className="mb-6 h-8 w-16" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1 p-8">
          <Skeleton className="mb-4 h-8 w-64" />
          <Skeleton className="mb-2 h-5 w-96" />
          <Skeleton className="mt-8 h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error && !topic) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-destructive">{error}</p>
          <Link href="/topics" className="mt-4 text-sm text-muted-foreground hover:text-foreground">
            Back to Topics
          </Link>
        </div>
      </div>
    );
  }

  if (examAssessment) {
    return (
      <AssessmentReveal
        data={examAssessment}
        topicTitle={topicTitle}
        onContinue={async () => {
          setExamAssessment(null);
          setExamSubmitted(true);
          await loadTopic();
        }}
        continueLabel="See Results & Next Steps"
      />
    );
  }

  if (isGeneratingNext) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background ambient-bg">
        <div className="glass-md rounded-2xl mx-auto max-w-md px-8 py-10 text-center">
          <h2 className="mb-6 text-xl font-semibold">Generating your next course...</h2>
          <LoadingSteps
            steps={[
              "Reviewing your performance...",
              "Identifying remaining gaps...",
              "Building your next curriculum...",
              "Writing new lessons...",
            ]}
            intervalMs={3000}
          />
        </div>
      </div>
    );
  }

  const activeSection = getActiveSection();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed left-4 top-4 z-50 glass-md rounded-xl p-2 shadow-lg lg:hidden"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 glass-sidebar transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <ScrollArea className="h-full">
          <div className="flex h-full flex-col p-5">
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-foreground leading-tight">
                {topicTitle}
              </h2>
              <div className="mt-3 flex items-center gap-2">
                {activeCourse && (
                  <Badge variant="secondary" className="text-xs">
                    v{activeCourse.versionNumber}
                  </Badge>
                )}
                <MasteryBadge score={masteryScore} size="sm" />
              </div>
            </div>

            <Separator className="mb-4 border-white/5" />

            {activeCourse ? (
              <nav className="flex-1 space-y-1">
                {activeCourse.sections
                  .sort((a, b) => a.orderIndex - b.orderIndex)
                  .map((section) => {
                    const isActive =
                      viewMode?.type === "section" &&
                      viewMode.sectionId === section.id;
                    return (
                      <button
                        key={section.id}
                        onClick={() => {
                          setViewMode({ type: "section", sectionId: section.id });
                          setSidebarOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                          isActive
                            ? "bg-violet-500/10 text-violet-400 font-medium"
                            : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                        }`}
                      >
                        <BookOpen className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{section.title}</span>
                      </button>
                    );
                  })}

                <Separator className="my-3 border-white/5" />

                <button
                  onClick={() => {
                    setViewMode({ type: "final-exam" });
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    viewMode?.type === "final-exam"
                      ? "bg-violet-500/10 text-violet-400 font-medium"
                      : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                  Final Exam
                </button>
              </nav>
            ) : (
              <p className="text-sm text-muted-foreground">No active course yet.</p>
            )}

            {previousCourses && previousCourses.length > 0 && (
              <div className="mt-4">
                <Collapsible
                  open={previousCoursesOpen}
                  onOpenChange={setPreviousCoursesOpen}
                >
                  <CollapsibleTrigger className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {previousCoursesOpen ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                    Previous Courses
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-1 space-y-1 pl-3">
                    {previousCourses.map((course) => (
                      <div
                        key={course.id}
                        className="rounded-md px-3 py-1.5 text-xs text-muted-foreground"
                      >
                        <span className="font-medium">v{course.versionNumber}</span>{" "}
                        — {course.title}
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              </div>
            )}

            <div className="mt-auto pt-6 space-y-1">
              <Link
                href={`/analytics/${topicId}`}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-violet-400 transition-colors"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Analytics
              </Link>
              <Link
                href={`/export/${topicId}`}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-violet-400 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </Link>
              <Link
                href={`/knowledge-graph/${topicId}`}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-violet-400 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Knowledge Graph
              </Link>
              <Link
                href="/topics"
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Topics
              </Link>
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-6 py-8 lg:px-10">
          {viewMode?.type === "section" && activeSection && (
            <SectionView
              section={activeSection}
              notes={notes}
              onNoteChange={handleNoteChange}
              revealedProblems={revealedProblems}
              onToggleProblem={toggleProblemReveal}
            />
          )}

          {viewMode?.type === "final-exam" && activeCourse?.finalExam && (
            <FinalExamView
              finalExam={activeCourse.finalExam}
              answers={examAnswers}
              onAnswerChange={(qId, val) =>
                setExamAnswers((prev) => ({ ...prev, [qId]: val }))
              }
              onSubmit={handleExamSubmit}
              isSubmitting={isSubmittingExam}
              submitted={examSubmitted}
              error={examError}
              masteryScore={masteryScore}
              onGenerateNext={handleGenerateNextCourse}
              topicStatus={topic?.status ?? ""}
            />
          )}

          {!viewMode && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <FileText className="mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">
                Select a section from the sidebar to start learning.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function SectionView({
  section,
  notes,
  onNoteChange,
  revealedProblems,
  onToggleProblem,
}: {
  section: Section;
  notes: Record<string, string>;
  onNoteChange: (lessonId: string, content: string) => void;
  revealedProblems: Set<string>;
  onToggleProblem: (problemId: string) => void;
}) {
  const objectives: string[] = safeParseJson(section.learningObjectivesJson, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground">{section.title}</h1>
      <p className="mt-2 text-muted-foreground leading-relaxed">
        {section.description}
      </p>

      {objectives.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
            <Target className="h-4 w-4" />
            Learning Objectives
          </div>
          <ul className="space-y-1.5 pl-6">
            {objectives.map((obj, i) => (
              <li
                key={i}
                className="text-sm text-muted-foreground list-disc leading-relaxed"
              >
                {obj}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Separator className="my-8 border-white/5" />

      <div className="space-y-12">
        {section.lessons
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((lesson) => (
            <LessonBlock
              key={lesson.id}
              lesson={lesson}
              note={notes[lesson.id] || ""}
              onNoteChange={(content) => onNoteChange(lesson.id, content)}
            />
          ))}
      </div>

      {section.problems.length > 0 && (
        <>
          <Separator className="my-10 border-white/5" />
          <div>
            <h2 className="mb-6 flex items-center gap-2 text-lg font-semibold text-foreground">
              <Pencil className="h-5 w-5" />
              Practice Problems
            </h2>
            <div className="space-y-6">
              {section.problems
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((problem, index) => (
                  <ProblemBlock
                    key={problem.id}
                    problem={problem}
                    index={index}
                    isRevealed={revealedProblems.has(problem.id)}
                    onToggle={() => onToggleProblem(problem.id)}
                  />
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const EXPLAIN_STYLES = [
  { id: "analogy", label: "Analogies", icon: "🔗" },
  { id: "eli5", label: "Simple", icon: "🧒" },
  { id: "formal", label: "Academic", icon: "🎓" },
  { id: "visual", label: "Visual", icon: "👁" },
  { id: "socratic", label: "Socratic", icon: "❓" },
] as const;

function LessonBlock({
  lesson,
  note,
  onNoteChange,
}: {
  lesson: Lesson;
  note: string;
  onNoteChange: (content: string) => void;
}) {
  const examples: string[] = safeParseJson(lesson.examplesJson, []);
  const takeaways: string[] = safeParseJson(lesson.keyTakeawaysJson, []);
  const [altContent, setAltContent] = useState<string | null>(null);
  const [altStyle, setAltStyle] = useState<string | null>(null);
  const [isLoadingAlt, setIsLoadingAlt] = useState(false);
  const [showStylePicker, setShowStylePicker] = useState(false);

  async function handleExplainDifferently(style: string) {
    setShowStylePicker(false);
    if (altStyle === style) {
      setAltContent(null);
      setAltStyle(null);
      return;
    }
    setIsLoadingAlt(true);
    setAltStyle(style);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ style }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAltContent(data.content);
    } catch {
      setAltContent(null);
      setAltStyle(null);
    } finally {
      setIsLoadingAlt(false);
    }
  }

  const displayContent = altContent || lesson.contentMarkdown;

  return (
    <div className="glass rounded-2xl p-6 mb-2">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          {lesson.title}
        </h3>
        <div className="relative shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowStylePicker(!showStylePicker)}
            className="glass gap-1.5 text-xs text-white/40 hover:text-violet-400 border-white/[0.08] h-7 px-2.5"
          >
            <RefreshCw className={`h-3 w-3 ${isLoadingAlt ? "animate-spin" : ""}`} />
            {altStyle ? "Switch Style" : "Explain Differently"}
          </Button>
          {showStylePicker && (
            <div className="absolute right-0 top-full mt-1 z-20 glass-strong rounded-xl p-2 min-w-[160px] shadow-xl">
              {EXPLAIN_STYLES.map((style) => (
                <button
                  key={style.id}
                  onClick={() => handleExplainDifferently(style.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${
                    altStyle === style.id
                      ? "bg-violet-500/15 text-violet-400"
                      : "text-white/60 hover:bg-white/5 hover:text-white/90"
                  }`}
                >
                  <span>{style.icon}</span>
                  <span>{style.label}</span>
                </button>
              ))}
              {altStyle && (
                <>
                  <div className="border-t border-white/5 my-1" />
                  <button
                    onClick={() => {
                      setAltContent(null);
                      setAltStyle(null);
                      setShowStylePicker(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/40 hover:bg-white/5 hover:text-white/70 transition-colors"
                  >
                    <span>↩</span>
                    <span>Show Original</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {altStyle && !isLoadingAlt && (
        <div className="mb-3 flex items-center gap-2">
          <span className="text-xs text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full">
            {EXPLAIN_STYLES.find((s) => s.id === altStyle)?.icon}{" "}
            {EXPLAIN_STYLES.find((s) => s.id === altStyle)?.label} style
          </span>
        </div>
      )}

      {isLoadingAlt ? (
        <div className="flex items-center gap-3 py-8">
          <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
          <span className="text-sm text-white/50">
            Generating {EXPLAIN_STYLES.find((s) => s.id === altStyle)?.label?.toLowerCase()} explanation...
          </span>
        </div>
      ) : (
        <EnhancedMarkdown content={displayContent} />
      )}

      {examples.length > 0 && (
        <div className="mt-6 space-y-3">
          {examples.map((example, i) => (
            <div
              key={i}
              className="rounded-lg border border-violet-500/15 bg-violet-500/5 px-4 py-3"
            >
              <div className="mb-1 text-xs font-medium uppercase tracking-wider text-violet-400/60">
                Example
              </div>
              <EnhancedMarkdown content={example} className="text-sm" />
            </div>
          ))}
        </div>
      )}

      {takeaways.length > 0 && (
        <div className="glass-md rounded-xl mt-6 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold mb-2">
            <Lightbulb className="h-4 w-4 text-yellow-500" />
            Key Takeaways
          </div>
          <ul className="space-y-1">
            {takeaways.map((t, i) => (
              <li key={i} className="text-sm text-muted-foreground list-disc ml-4 leading-relaxed">
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6">
        <div className="mb-2 text-xs font-medium text-muted-foreground/60 uppercase tracking-wider">
          Your Notes
        </div>
        <Textarea
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Take notes on this lesson..."
          className="glass-input min-h-[60px] resize-y text-sm"
        />
      </div>

      <FlashcardGenerator lessonId={lesson.id} />

      <TeachBack lessonId={lesson.id} lessonTitle={lesson.title} />

      <LessonChat lessonId={lesson.id} />
    </div>
  );
}

function FlashcardGenerator({ lessonId }: { lessonId: string }) {
  const [cards, setCards] = useState<{ id: string; front: string; back: string }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());

  async function handleGenerate() {
    setIsGenerating(true);
    try {
      const res = await fetch(`/api/lessons/${lessonId}/flashcards`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setCards(data);
        setIsOpen(true);
      }
    } catch {
      /* ignore */
    } finally {
      setIsGenerating(false);
    }
  }

  async function loadCards() {
    try {
      const res = await fetch(`/api/lessons/${lessonId}/flashcards`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          setCards(data);
        }
      }
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    loadCards();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  function toggleFlip(cardId: string) {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) next.delete(cardId);
      else next.add(cardId);
      return next;
    });
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={cards.length > 0 ? () => setIsOpen(!isOpen) : handleGenerate}
          disabled={isGenerating}
          className="gap-2 text-xs text-white/40 hover:text-white/70"
        >
          {isGenerating ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Layers className="h-3 w-3" />
          )}
          {cards.length > 0
            ? `${isOpen ? "Hide" : "Show"} Flashcards (${cards.length})`
            : "Generate Flashcards"}
        </Button>
      </div>

      {isOpen && cards.length > 0 && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2 animate-in fade-in duration-300">
          {cards.map((card) => (
            <div
              key={card.id}
              onClick={() => toggleFlip(card.id)}
              className="glass-card rounded-xl px-4 py-3 cursor-pointer min-h-[80px] flex flex-col justify-center transition-all"
            >
              {!flippedCards.has(card.id) ? (
                <p className="text-sm text-white/70">{card.front}</p>
              ) : (
                <div className="animate-in fade-in duration-200">
                  <div className="text-[10px] text-violet-400/60 uppercase tracking-wider font-medium mb-1">
                    Answer
                  </div>
                  <p className="text-sm text-white/60">{card.back}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LessonChat({ lessonId }: { lessonId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const question = input.trim();
    if (!question || isLoading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setIsLoading(true);

    try {
      const res = await fetch(`/api/lessons/${lessonId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history: messages }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I couldn't process your question. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-xs text-white/35 hover:text-violet-400 transition-colors"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        {isOpen ? "Hide Q&A" : "Ask a question about this lesson"}
      </button>

      {isOpen && (
        <div className="mt-3 glass-md rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {messages.length > 0 && (
            <div className="max-h-64 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                      msg.role === "user"
                        ? "glass-bubble-user text-[#e8e8ed]"
                        : "glass-bubble text-white/80"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-invert prose-sm max-w-none [&_p]:mb-1 [&_p]:mt-0">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="glass-bubble rounded-xl px-3 py-2">
                    <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}

          <div className="flex gap-2 p-3 border-t border-white/5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask about this lesson..."
              className="flex-1 glass-input rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/25 outline-none"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-9 w-9 shrink-0 bg-violet-500/80 text-white hover:bg-violet-500/90 disabled:opacity-30"
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function detectProblemType(
  prompt: string,
  answer: string
): "mcq" | "code" | "free" {
  if (/^[A-D]\)\s/m.test(prompt) || /\n[A-D]\)\s/.test(prompt)) return "mcq";
  if (answer.includes("```") || /^\s*(function|const|let|var|class|def |import )/m.test(answer))
    return "code";
  return "free";
}

function parseMcqOptions(prompt: string): { questionText: string; options: { label: string; text: string }[] } {
  const lines = prompt.split("\n");
  const questionLines: string[] = [];
  const options: { label: string; text: string }[] = [];

  for (const line of lines) {
    const match = line.match(/^([A-D])\)\s+(.*)/);
    if (match) {
      options.push({ label: match[1], text: match[2] });
    } else if (options.length === 0) {
      questionLines.push(line);
    }
  }

  return { questionText: questionLines.join("\n").trim(), options };
}

function ProblemBlock({
  problem,
  index,
  isRevealed,
  onToggle,
}: {
  problem: Problem;
  index: number;
  isRevealed: boolean;
  onToggle: () => void;
}) {
  const problemType = detectProblemType(problem.prompt, problem.hiddenAnswer);
  const [userAnswer, setUserAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const mcq =
    problemType === "mcq" ? parseMcqOptions(problem.prompt) : null;

  const correctOption = problem.hiddenAnswer.trim().charAt(0).toUpperCase();
  const isCorrect =
    problemType === "mcq"
      ? selectedOption === correctOption
      : false;

  function handleSubmitMcq() {
    setSubmitted(true);
  }

  const typeLabel =
    problemType === "mcq"
      ? "Multiple Choice"
      : problemType === "code"
        ? "Code Challenge"
        : "Free Response";

  const typeBadgeColor =
    problemType === "mcq"
      ? "bg-blue-500/10 text-blue-400"
      : problemType === "code"
        ? "bg-emerald-500/10 text-emerald-400"
        : "bg-violet-500/10 text-violet-400";

  return (
    <div className="glass-card rounded-xl p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Problem {index + 1}
        </span>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeBadgeColor}`}>
          {typeLabel}
        </span>
      </div>

      {/* MCQ */}
      {problemType === "mcq" && mcq ? (
        <div>
          <p className="text-sm text-foreground leading-relaxed mb-4">
            {mcq.questionText}
          </p>
          <div className="space-y-2">
            {mcq.options.map((opt) => {
              const isSelected = selectedOption === opt.label;
              const showResult = submitted;
              const isCorrectOpt = opt.label === correctOption;

              let optClass =
                "glass rounded-lg px-4 py-2.5 text-sm cursor-pointer transition-all border";
              if (showResult && isCorrectOpt) {
                optClass +=
                  " border-emerald-400/40 bg-emerald-500/10 text-emerald-400";
              } else if (showResult && isSelected && !isCorrectOpt) {
                optClass +=
                  " border-red-400/40 bg-red-500/10 text-red-400";
              } else if (isSelected) {
                optClass +=
                  " border-violet-400/40 bg-violet-500/10 text-violet-400";
              } else {
                optClass +=
                  " border-white/[0.06] text-white/70 hover:border-white/10 hover:bg-white/[0.03]";
              }

              return (
                <button
                  key={opt.label}
                  onClick={() => !submitted && setSelectedOption(opt.label)}
                  disabled={submitted}
                  className={`${optClass} w-full text-left flex items-center gap-3`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold shrink-0 ${
                      showResult && isCorrectOpt
                        ? "bg-emerald-400/20 text-emerald-400"
                        : isSelected
                          ? "bg-violet-400/20 text-violet-400"
                          : "bg-white/5 text-white/40"
                    }`}
                  >
                    {opt.label}
                  </span>
                  {opt.text}
                </button>
              );
            })}
          </div>
          {!submitted && selectedOption && (
            <Button
              onClick={handleSubmitMcq}
              size="sm"
              className="mt-4 gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
            >
              <Send className="h-3.5 w-3.5" />
              Check Answer
            </Button>
          )}
          {submitted && (
            <div className="mt-4 animate-in fade-in duration-200">
              <div
                className={`rounded-lg px-4 py-3 text-sm ${
                  isCorrect
                    ? "border border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                    : "border border-red-500/20 bg-red-500/5 text-red-400"
                }`}
              >
                {isCorrect ? "Correct!" : `Incorrect. The answer is ${correctOption}).`}
              </div>
              <div className="glass rounded-lg px-4 py-3 mt-2">
                <div className="mb-1 text-xs font-medium text-muted-foreground">
                  Explanation
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {problem.explanation}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : problemType === "code" ? (
        /* Code Challenge */
        <div>
          <p className="text-sm text-foreground leading-relaxed mb-4">
            {problem.prompt}
          </p>
          <div className="rounded-xl border border-white/[0.06] bg-[#0a0a12] overflow-hidden mb-4">
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Write your code here..."
              spellCheck={false}
              className="w-full min-h-[100px] resize-y bg-transparent px-4 py-3 font-mono text-sm text-white/80 placeholder:text-white/15 outline-none"
              style={{ tabSize: 2 }}
              onKeyDown={(e) => {
                if (e.key === "Tab") {
                  e.preventDefault();
                  const start = e.currentTarget.selectionStart;
                  const end = e.currentTarget.selectionEnd;
                  const newVal =
                    userAnswer.substring(0, start) +
                    "  " +
                    userAnswer.substring(end);
                  setUserAnswer(newVal);
                }
              }}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggle}
            className="gap-2 glass border-white/10 hover:bg-white/5"
          >
            {isRevealed ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Hide Solution
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Show Solution
              </>
            )}
          </Button>
          {isRevealed && (
            <div className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="rounded-lg border border-green-500/20 bg-green-500/5 px-4 py-3 overflow-x-auto">
                <div className="mb-1 text-xs font-medium text-green-500">
                  Solution
                </div>
                <EnhancedMarkdown
                  content={
                    problem.hiddenAnswer.includes("```")
                      ? problem.hiddenAnswer
                      : "```\n" + problem.hiddenAnswer + "\n```"
                  }
                />
              </div>
              <div className="glass rounded-lg px-4 py-3">
                <div className="mb-1 text-xs font-medium text-muted-foreground">
                  Explanation
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {problem.explanation}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Free Response (original) */
        <div>
          <p className="text-sm text-foreground leading-relaxed">
            {problem.prompt}
          </p>
          <div className="mt-4">
            <Textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your answer..."
              className="glass-input min-h-[80px] resize-y text-sm mb-3"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={onToggle}
              className="gap-2 glass border-white/10 hover:bg-white/5"
            >
              {isRevealed ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide Answer
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Reveal Answer
                </>
              )}
            </Button>
            {isRevealed && (
              <div className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="rounded-lg border border-green-500/20 bg-green-500/5 px-4 py-3">
                  <div className="mb-1 text-xs font-medium text-green-500">
                    Answer
                  </div>
                  <p className="text-sm text-foreground">
                    {problem.hiddenAnswer}
                  </p>
                </div>
                <div className="glass rounded-lg px-4 py-3">
                  <div className="mb-1 text-xs font-medium text-muted-foreground">
                    Explanation
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {problem.explanation}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FinalExamView({
  finalExam,
  answers,
  onAnswerChange,
  onSubmit,
  isSubmitting,
  submitted,
  error,
  masteryScore,
  onGenerateNext,
  topicStatus,
}: {
  finalExam: FinalExam;
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitted: boolean;
  error: string | null;
  masteryScore: number;
  onGenerateNext: () => void;
  topicStatus: string;
}) {
  const questions = safeParseJson<{ id: string; prompt: string }[]>(
    finalExam.questionsJson,
    []
  );
  const evaluation = finalExam.evaluation;
  const hasEvaluation = !!evaluation;

  if (isSubmitting) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="glass-md rounded-2xl px-8 py-10 text-center">
          <h2 className="mb-6 text-xl font-semibold">Evaluating your exam...</h2>
          <LoadingSteps
            steps={[
              "Reading your answers...",
              "Evaluating performance...",
              "Updating mastery score...",
              "Preparing feedback...",
            ]}
            intervalMs={2500}
          />
        </div>
      </div>
    );
  }

  if (hasEvaluation) {
    const strengths: string[] = safeParseJson(evaluation.strengthsJson, []);
    const gaps: string[] = safeParseJson(evaluation.remainingGapsJson, []);
    const nextCourseReady =
      topicStatus === "next_course_ready" ||
      evaluation.nextCourseDirection !== undefined;

    return (
      <div>
        <h1 className="mb-2 text-2xl font-semibold text-foreground">
          Final Exam Results
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s how you did and what comes next.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="glass-md rounded-xl p-6 flex items-center gap-4">
            <MasteryBadge score={masteryScore} size="lg" />
            <div>
              <p className="text-sm font-medium text-foreground">Updated Mastery</p>
              <p className="text-xs text-muted-foreground">
                {evaluation.masteryDelta >= 0 ? "+" : ""}
                {Math.round(evaluation.masteryDelta)}% change
              </p>
            </div>
          </div>
          <div className="glass-md rounded-xl p-6">
            <p className="text-sm font-medium text-foreground mb-1">
              Next Direction
            </p>
            <Badge variant="secondary" className="capitalize">
              {evaluation.nextCourseDirection}
            </Badge>
          </div>
        </div>

        {strengths.length > 0 && (
          <div className="mt-6">
            <h3 className="mb-2 text-sm font-medium text-foreground">Strengths</h3>
            <ul className="space-y-1.5 pl-5">
              {strengths.map((s, i) => (
                <li key={i} className="list-disc text-sm text-green-400/80 rounded-md px-2 py-0.5 bg-green-500/5 border border-green-500/10">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {gaps.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 text-sm font-medium text-foreground">
              Remaining Gaps
            </h3>
            <ul className="space-y-1.5 pl-5">
              {gaps.map((g, i) => (
                <li key={i} className="list-disc text-sm text-orange-400/80 rounded-md px-2 py-0.5 bg-orange-500/5 border border-orange-500/10">
                  {g}
                </li>
              ))}
            </ul>
          </div>
        )}

        {evaluation.nextCourseSummary && (
          <div className="glass-md rounded-xl mt-6 p-5">
            <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Next Course Preview
            </p>
            <p className="text-sm text-foreground leading-relaxed">
              {evaluation.nextCourseSummary}
            </p>
          </div>
        )}

        {nextCourseReady && (
          <div className="mt-8">
            <Button
              onClick={onGenerateNext}
              size="lg"
              className="gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
            >
              <Sparkles className="h-4 w-4" />
              Generate Next Course
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-foreground">Final Exam</h1>
      <p className="text-muted-foreground">
        Answer all questions to complete this course and update your mastery score.
      </p>

      <div className="border-b border-white/5 my-8" />

      <div className="space-y-8">
        {questions.map((q, i) => (
          <div key={q.id} className="glass rounded-2xl p-6 space-y-3">
            <span className="text-sm font-medium text-muted-foreground">
              Question {i + 1}
            </span>
            <p className="text-base leading-relaxed text-foreground">{q.prompt}</p>
            <Textarea
              value={answers[q.id] || ""}
              onChange={(e) => onAnswerChange(q.id, e.target.value)}
              placeholder="Type your answer..."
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

      <div className="mt-8 flex justify-end">
        <Button
          onClick={onSubmit}
          size="lg"
          className="gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit Final Exam
        </Button>
      </div>
    </div>
  );
}

function safeParseJson<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}
