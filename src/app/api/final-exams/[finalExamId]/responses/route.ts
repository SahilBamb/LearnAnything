import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { evaluateFinalExam } from "@/lib/ai-service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ finalExamId: string }> }
) {
  try {
    const { finalExamId } = await params;
    const { answers } = await request.json();

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: "answers array is required" },
        { status: 400 }
      );
    }

    const finalExam = await prisma.finalExam.findUnique({
      where: { id: finalExamId },
      include: {
        course: {
          include: {
            topic: {
              include: {
                topicProfile: true,
                masteryHistory: { orderBy: { createdAt: "desc" } },
              },
            },
          },
        },
      },
    });

    if (!finalExam) {
      return NextResponse.json(
        { error: "Final exam not found" },
        { status: 404 }
      );
    }

    await prisma.finalExamResponse.createMany({
      data: answers.map(
        (a: { questionId: string; answer: string }) => ({
          finalExamId,
          questionId: a.questionId,
          answerText: a.answer,
        })
      ),
    });

    const topic = finalExam.course.topic;
    const courseGoals = JSON.parse(finalExam.course.goalsJson);
    const examQuestions = JSON.parse(finalExam.questionsJson);
    const previousMastery =
      topic.topicProfile?.latestMasteryScore ?? 0;

    await prisma.topic.update({
      where: { id: topic.id },
      data: { status: "final_evaluation_in_progress" },
    });

    const result = await evaluateFinalExam(
      topic.rawPrompt,
      courseGoals,
      examQuestions,
      answers,
      previousMastery
    );

    await prisma.finalExamEvaluation.create({
      data: {
        finalExamId,
        score: result.updatedMasteryScore,
        masteryDelta: result.masteryDelta,
        strengthsJson: JSON.stringify(result.strengths),
        remainingGapsJson: JSON.stringify(result.remainingGaps),
        recommendedNextTopicsJson: JSON.stringify(result.adjacentTopics),
        nextCourseSummary: result.nextCourseSummary,
        nextCourseDirection: result.nextCourseDirection,
      },
    });

    await prisma.topicProfile.update({
      where: { topicId: topic.id },
      data: {
        latestMasteryScore: result.updatedMasteryScore,
        confidenceScore: result.confidenceScore,
        breadthScore: result.breadthScore,
        depthScore: result.depthScore,
        lastEvaluatedAt: new Date(),
      },
    });

    await prisma.masteryHistory.create({
      data: {
        topicId: topic.id,
        sourceType: "final_exam",
        sourceId: finalExamId,
        score: result.updatedMasteryScore,
        breadthScore: result.breadthScore,
        depthScore: result.depthScore,
        confidenceScore: result.confidenceScore,
      },
    });

    await prisma.course.update({
      where: { id: finalExam.courseId },
      data: { status: "completed" },
    });

    await prisma.topic.update({
      where: { id: topic.id },
      data: { status: "next_course_ready" },
    });

    return NextResponse.json({
      status: "next_course_ready",
      evaluation: result,
    });
  } catch (error) {
    console.error("Failed to process final exam responses:", error);
    return NextResponse.json(
      { error: "Failed to process final exam responses" },
      { status: 500 }
    );
  }
}
