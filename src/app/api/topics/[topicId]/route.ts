import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ topicId: string }> }
) {
  try {
    const { topicId } = await params;

    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
      include: {
        topicProfile: true,
        courses: {
          include: {
            sections: {
              include: { lessons: true, problems: true },
              orderBy: { orderIndex: "asc" },
            },
            finalExam: true,
          },
        },
        diagnostics: true,
        masteryHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    return NextResponse.json(topic);
  } catch (error) {
    console.error("Failed to fetch topic:", error);
    return NextResponse.json(
      { error: "Failed to fetch topic" },
      { status: 500 }
    );
  }
}
