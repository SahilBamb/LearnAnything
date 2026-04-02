import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function GET(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get("topicId");

    if (!topicId) {
      return NextResponse.json({ error: "topicId required" }, { status: 400 });
    }

    const topic = await prisma.topic.findFirst({
      where: { id: topicId, userId },
      include: {
        topicProfile: true,
        courses: {
          orderBy: { versionNumber: "desc" },
          take: 1,
          include: {
            sections: {
              orderBy: { orderIndex: "asc" },
              include: {
                lessons: {
                  orderBy: { orderIndex: "asc" },
                  include: {
                    notes: {
                      where: { userId },
                      select: { content: true },
                    },
                  },
                },
                problems: { orderBy: { orderIndex: "asc" } },
              },
            },
          },
        },
      },
    });

    if (!topic || topic.courses.length === 0) {
      return NextResponse.json({ error: "No course found" }, { status: 404 });
    }

    const course = topic.courses[0];

    const data = {
      topicTitle: topic.normalizedTitle || topic.rawPrompt,
      courseTitle: course.title,
      courseSummary: course.summary,
      mastery: Math.round(topic.topicProfile?.latestMasteryScore ?? 0),
      sections: course.sections.map((s) => ({
        title: s.title,
        description: s.description,
        lessons: s.lessons.map((l) => ({
          title: l.title,
          content: l.contentMarkdown,
          examples: l.examplesJson ? JSON.parse(l.examplesJson) : [],
          takeaways: l.keyTakeawaysJson ? JSON.parse(l.keyTakeawaysJson) : [],
          note: l.notes[0]?.content || null,
        })),
        problems: s.problems.map((p) => ({
          prompt: p.prompt,
          answer: p.hiddenAnswer,
          explanation: p.explanation,
        })),
      })),
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error("Export failed:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
