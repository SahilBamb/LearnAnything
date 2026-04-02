import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function GET(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get("topicId");

    const whereClause = topicId
      ? { lesson: { section: { course: { topic: { id: topicId, userId } } } } }
      : { lesson: { section: { course: { topic: { userId } } } } };

    const flashcards = await prisma.flashcard.findMany({
      where: whereClause,
      select: {
        front: true,
        back: true,
        lesson: {
          select: {
            title: true,
            section: {
              select: {
                course: {
                  select: {
                    topic: {
                      select: { normalizedTitle: true, rawPrompt: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (flashcards.length === 0) {
      return NextResponse.json(
        { error: "No flashcards found" },
        { status: 404 }
      );
    }

    // Anki tab-separated format: front\tback\ttags
    const lines = flashcards.map((card) => {
      const topic =
        card.lesson.section.course.topic.normalizedTitle ||
        card.lesson.section.course.topic.rawPrompt;
      const tag = topic.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_]/g, "");
      const front = card.front.replace(/\t/g, " ").replace(/\n/g, "<br>");
      const back = card.back.replace(/\t/g, " ").replace(/\n/g, "<br>");
      return `${front}\t${back}\t${tag}`;
    });

    const content = lines.join("\n");

    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="learnanything-flashcards.txt"`,
      },
    });
  } catch (error) {
    console.error("Anki export failed:", error);
    return NextResponse.json(
      { error: "Export failed" },
      { status: 500 }
    );
  }
}
