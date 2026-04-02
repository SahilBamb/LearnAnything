import { z } from "zod";

export const DiagnosticQuestionSchema = z.object({
  id: z.string(),
  type: z.string(),
  prompt: z.string(),
});

export const DiagnosticGenerationSchema = z.object({
  normalizedTopicTitle: z.string(),
  normalizedTopicDescription: z.string(),
  subjectDomain: z.string(),
  scopeScore: z.number().min(0).max(1),
  difficultyEstimate: z.number().min(0).max(1),
  diagnosticQuestions: z.array(DiagnosticQuestionSchema),
});

export const CourseLessonSchema = z.object({
  title: z.string(),
  contentMarkdown: z.string(),
  examples: z.array(z.string()).optional(),
  keyTakeaways: z.array(z.string()).optional(),
});

export const CourseProblemSchema = z.object({
  prompt: z.string(),
  hiddenAnswer: z.string(),
  explanation: z.string(),
});

export const CourseSectionSchema = z.object({
  title: z.string(),
  description: z.string(),
  learningObjectives: z.array(z.string()),
  lessons: z.array(CourseLessonSchema),
  problems: z.array(CourseProblemSchema),
});

export const FinalExamQuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
});

export const DiagnosticEvaluationSchema = z.object({
  estimatedMasteryScore: z.number(),
  breadthScore: z.number(),
  depthScore: z.number(),
  confidenceScore: z.number(),
  reasoningQualityScore: z.number().optional().default(0),
  summaryText: z.string().optional().default(""),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  misconceptions: z.array(z.string()),
  course: z.object({
    title: z.string(),
    summary: z.string(),
    goals: z.array(z.string()),
    sections: z.array(CourseSectionSchema),
  }),
  finalExam: z.object({
    questions: z.array(FinalExamQuestionSchema),
  }),
});

export const FinalExamEvaluationSchema = z.object({
  updatedMasteryScore: z.number(),
  masteryDelta: z.number(),
  breadthScore: z.number(),
  depthScore: z.number(),
  confidenceScore: z.number(),
  strengths: z.array(z.string()),
  remainingGaps: z.array(z.string()),
  nextCourseDirection: z.enum(["deepen", "broaden", "remediate", "advance"]),
  adjacentTopics: z.array(z.string()),
  nextCourseSummary: z.string(),
});

export type DiagnosticQuestion = z.infer<typeof DiagnosticQuestionSchema>;
export type DiagnosticGeneration = z.infer<typeof DiagnosticGenerationSchema>;
export type CourseLesson = z.infer<typeof CourseLessonSchema>;
export type CourseProblem = z.infer<typeof CourseProblemSchema>;
export type CourseSection = z.infer<typeof CourseSectionSchema>;
export type FinalExamQuestion = z.infer<typeof FinalExamQuestionSchema>;
export type DiagnosticEvaluation = z.infer<typeof DiagnosticEvaluationSchema>;
export type FinalExamEvaluation = z.infer<typeof FinalExamEvaluationSchema>;
