import { getOpenAI, MODEL } from "@/lib/ai";
import {
  DiagnosticGenerationSchema,
  DiagnosticEvaluationSchema,
  FinalExamEvaluationSchema,
  type DiagnosticGeneration,
  type DiagnosticEvaluation,
  type FinalExamEvaluation,
} from "@/lib/schemas";
import {
  buildDiagnosticGenerationPrompt,
  buildDiagnosticEvaluationPrompt,
  buildFinalExamEvaluationPrompt,
  buildNextCoursePrompt,
} from "@/lib/prompts";

export async function generateDiagnostic(
  topicPrompt: string,
  priorKnowledge: string,
): Promise<DiagnosticGeneration> {
  const prompt = buildDiagnosticGenerationPrompt(topicPrompt, priorKnowledge);

  try {
    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      throw new Error("OpenAI returned an empty response for diagnostic generation");
    }

    const parsed = JSON.parse(raw);
    const result = DiagnosticGenerationSchema.parse(parsed);
    return result;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse diagnostic generation JSON: ${error.message}`);
    }
    throw error;
  }
}

export async function evaluateDiagnosticAndGenerateCourse(
  topic: string,
  priorKnowledge: string,
  questions: { id: string; prompt: string }[],
  answers: { questionId: string; answer: string }[],
): Promise<DiagnosticEvaluation> {
  const prompt = buildDiagnosticEvaluationPrompt(
    topic,
    priorKnowledge,
    questions,
    answers,
  );

  try {
    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.4,
      max_tokens: 16384,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      throw new Error("OpenAI returned an empty response for diagnostic evaluation");
    }

    const parsed = JSON.parse(raw);
    const result = DiagnosticEvaluationSchema.parse(parsed);
    return result;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse diagnostic evaluation JSON: ${error.message}`);
    }
    throw error;
  }
}

export async function evaluateFinalExam(
  topic: string,
  courseGoals: string[],
  examQuestions: { id: string; prompt: string }[],
  examAnswers: { questionId: string; answer: string }[],
  previousMastery: number,
): Promise<FinalExamEvaluation> {
  const prompt = buildFinalExamEvaluationPrompt(
    topic,
    courseGoals,
    examQuestions,
    examAnswers,
    previousMastery,
  );

  try {
    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.3,
      max_tokens: 4096,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      throw new Error("OpenAI returned an empty response for final exam evaluation");
    }

    const parsed = JSON.parse(raw);
    const result = FinalExamEvaluationSchema.parse(parsed);
    return result;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse final exam evaluation JSON: ${error.message}`);
    }
    throw error;
  }
}

export async function generateNextCourse(
  topic: string,
  evaluation: {
    updatedMasteryScore: number;
    strengths: string[];
    remainingGaps: string[];
    nextCourseDirection: string;
    adjacentTopics: string[];
    nextCourseSummary: string;
  },
  masteryHistory: { iteration: number; masteryScore: number }[],
  studentNotes?: { lessonTitle: string; note: string }[],
): Promise<DiagnosticEvaluation> {
  const prompt = buildNextCoursePrompt(topic, evaluation, masteryHistory, studentNotes);

  try {
    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.4,
      max_tokens: 16384,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      throw new Error("OpenAI returned an empty response for next course generation");
    }

    const parsed = JSON.parse(raw);
    const result = DiagnosticEvaluationSchema.parse(parsed);
    return result;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse next course generation JSON: ${error.message}`);
    }
    throw error;
  }
}
