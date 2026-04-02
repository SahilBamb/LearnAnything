import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { evaluateDiagnosticAndGenerateCourse } from "@/lib/ai-service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ diagnosticId: string }> }
) {
  try {
    const { diagnosticId } = await params;
    const { answers } = await request.json();

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: "answers array is required" },
        { status: 400 }
      );
    }

    const diagnostic = await prisma.diagnostic.findUnique({
      where: { id: diagnosticId },
      include: {
        topic: {
          include: { priorKnowledge: true },
        },
      },
    });

    if (!diagnostic) {
      return NextResponse.json(
        { error: "Diagnostic not found" },
        { status: 404 }
      );
    }

    await prisma.diagnosticResponse.createMany({
      data: answers.map(
        (a: { questionId: string; answer: string }) => ({
          diagnosticId,
          questionId: a.questionId,
          answerText: a.answer,
        })
      ),
    });

    await prisma.diagnostic.update({
      where: { id: diagnosticId },
      data: { status: "submitted" },
    });

    const topic = diagnostic.topic;
    const priorKnowledge =
      topic.priorKnowledge[0]?.rawText ?? "";
    const questions = JSON.parse(diagnostic.questionsJson);

    const result = await evaluateDiagnosticAndGenerateCourse(
      topic.rawPrompt,
      priorKnowledge,
      questions,
      answers
    );

    await prisma.diagnosticEvaluation.create({
      data: {
        diagnosticId,
        strengthsJson: JSON.stringify(result.strengths),
        weaknessesJson: JSON.stringify(result.weaknesses),
        misconceptionFlagsJson: JSON.stringify(result.misconceptions),
        reasoningQualityScore: result.reasoningQualityScore ?? 0,
        estimatedMasteryScore: result.estimatedMasteryScore,
        summaryText: result.summaryText ?? "",
      },
    });

    const course = await prisma.course.create({
      data: {
        topicId: topic.id,
        versionNumber: 1,
        sourceEvaluationType: "diagnostic",
        sourceEvaluationId: diagnosticId,
        title: result.course.title,
        summary: result.course.summary,
        goalsJson: JSON.stringify(result.course.goals),
        status: "draft",
      },
    });

    for (let si = 0; si < result.course.sections.length; si++) {
      const sectionData = result.course.sections[si];

      const section = await prisma.section.create({
        data: {
          courseId: course.id,
          orderIndex: si,
          title: sectionData.title,
          description: sectionData.description,
          learningObjectivesJson: JSON.stringify(
            sectionData.learningObjectives
          ),
        },
      });

      for (let li = 0; li < sectionData.lessons.length; li++) {
        const lessonData = sectionData.lessons[li];
        await prisma.lesson.create({
          data: {
            sectionId: section.id,
            orderIndex: li,
            title: lessonData.title,
            contentMarkdown: lessonData.contentMarkdown,
            examplesJson: lessonData.examples
              ? JSON.stringify(lessonData.examples)
              : null,
            keyTakeawaysJson: lessonData.keyTakeaways
              ? JSON.stringify(lessonData.keyTakeaways)
              : null,
          },
        });
      }

      for (let pi = 0; pi < sectionData.problems.length; pi++) {
        const problemData = sectionData.problems[pi];
        await prisma.sectionProblem.create({
          data: {
            sectionId: section.id,
            orderIndex: pi,
            prompt: problemData.prompt,
            hiddenAnswer: problemData.hiddenAnswer,
            explanation: problemData.explanation,
          },
        });
      }
    }

    await prisma.finalExam.create({
      data: {
        courseId: course.id,
        questionsJson: JSON.stringify(result.finalExam.questions),
      },
    });

    await prisma.topic.update({
      where: { id: topic.id },
      data: { status: "studying" },
    });

    await prisma.topicProfile.update({
      where: { topicId: topic.id },
      data: {
        latestMasteryScore: result.estimatedMasteryScore,
        confidenceScore: result.confidenceScore,
        breadthScore: result.breadthScore,
        depthScore: result.depthScore,
        lastEvaluatedAt: new Date(),
        activeCourseId: course.id,
      },
    });

    await prisma.masteryHistory.create({
      data: {
        topicId: topic.id,
        sourceType: "diagnostic",
        sourceId: diagnosticId,
        score: result.estimatedMasteryScore,
        breadthScore: result.breadthScore,
        depthScore: result.depthScore,
        confidenceScore: result.confidenceScore,
      },
    });

    await prisma.course.update({
      where: { id: course.id },
      data: { status: "active" },
    });

    return NextResponse.json({
      status: "course_ready",
      courseId: course.id,
      evaluation: {
        estimatedMasteryScore: result.estimatedMasteryScore,
        breadthScore: result.breadthScore,
        depthScore: result.depthScore,
        confidenceScore: result.confidenceScore,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        misconceptions: result.misconceptions,
        summaryText: result.summaryText,
        courseTitle: result.course.title,
        courseSummary: result.course.summary,
        courseGoals: result.course.goals,
        sectionCount: result.course.sections.length,
        lessonCount: result.course.sections.reduce(
          (sum, s) => sum + s.lessons.length,
          0
        ),
      },
    });
  } catch (error) {
    console.error("Failed to process diagnostic responses:", error);
    return NextResponse.json(
      { error: "Failed to process diagnostic responses" },
      { status: 500 }
    );
  }
}
