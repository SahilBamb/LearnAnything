import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateNextCourse } from "@/lib/ai-service";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ topicId: string }> }
) {
  try {
    const { topicId } = await params;
    const userId = await getCurrentUserId();

    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
      include: {
        topicProfile: true,
        courses: {
          include: {
            finalExam: { include: { evaluation: true } },
            sections: {
              include: {
                lessons: {
                  include: {
                    notes: {
                      where: { userId },
                      select: { content: true },
                    },
                  },
                },
              },
            },
          },
          orderBy: { versionNumber: "desc" },
        },
        masteryHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!topic) {
      return NextResponse.json(
        { error: "Topic not found" },
        { status: 404 }
      );
    }

    const latestCourse = topic.courses[0];
    const latestEvaluation = latestCourse?.finalExam?.evaluation;

    if (!latestEvaluation) {
      return NextResponse.json(
        { error: "No final exam evaluation found to base next course on" },
        { status: 400 }
      );
    }

    const studentNotes: { lessonTitle: string; note: string }[] = [];
    if (latestCourse?.sections) {
      for (const section of latestCourse.sections) {
        for (const lesson of section.lessons) {
          const noteContent = lesson.notes?.[0]?.content?.trim();
          if (noteContent) {
            studentNotes.push({
              lessonTitle: lesson.title,
              note: noteContent,
            });
          }
        }
      }
    }

    const result = await generateNextCourse(
      topic.rawPrompt,
      {
        updatedMasteryScore: latestEvaluation.score,
        strengths: JSON.parse(latestEvaluation.strengthsJson),
        remainingGaps: JSON.parse(latestEvaluation.remainingGapsJson),
        nextCourseDirection: latestEvaluation.nextCourseDirection,
        adjacentTopics: JSON.parse(latestEvaluation.recommendedNextTopicsJson),
        nextCourseSummary: latestEvaluation.nextCourseSummary,
      },
      topic.masteryHistory.map((h) => ({
        iteration: 0,
        masteryScore: h.score,
      })),
      studentNotes,
    );

    const newVersionNumber = (latestCourse?.versionNumber ?? 0) + 1;

    const course = await prisma.course.create({
      data: {
        topicId,
        versionNumber: newVersionNumber,
        sourceEvaluationType: "final_exam",
        sourceEvaluationId: latestEvaluation.id,
        title: result.course.title,
        summary: result.course.summary,
        goalsJson: JSON.stringify(result.course.goals),
        status: "active",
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

    if (latestCourse) {
      await prisma.course.update({
        where: { id: latestCourse.id },
        data: { status: "archived" },
      });
    }

    await prisma.topicProfile.update({
      where: { topicId },
      data: { activeCourseId: course.id },
    });

    await prisma.topic.update({
      where: { id: topicId },
      data: { status: "studying" },
    });

    return NextResponse.json({
      status: "studying",
      courseId: course.id,
    });
  } catch (error) {
    console.error("Failed to generate next course:", error);
    return NextResponse.json(
      { error: "Failed to generate next course" },
      { status: 500 }
    );
  }
}
