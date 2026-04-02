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
        masteryHistory: { orderBy: { createdAt: "asc" } },
        courses: {
          select: {
            id: true,
            versionNumber: true,
            title: true,
            status: true,
            createdAt: true,
          },
          orderBy: { versionNumber: "asc" },
        },
        diagnostics: {
          select: { id: true, createdAt: true },
          orderBy: { createdAt: "asc" },
          take: 1,
        },
      },
    });

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    const timeline = topic.masteryHistory.map((entry) => ({
      id: entry.id,
      date: entry.createdAt.toISOString(),
      score: Math.round(entry.score),
      breadth: Math.round(entry.breadthScore),
      depth: Math.round(entry.depthScore),
      confidence: Math.round(entry.confidenceScore),
      source: entry.sourceType,
    }));

    const courses = topic.courses.map((c) => ({
      id: c.id,
      version: c.versionNumber,
      title: c.title,
      status: c.status,
      date: c.createdAt.toISOString(),
    }));

    const currentMastery = topic.topicProfile?.latestMasteryScore ?? 0;
    const firstScore = timeline.length > 0 ? timeline[0].score : 0;
    const totalImprovement = Math.round(currentMastery - firstScore);

    return NextResponse.json({
      topicId: topic.id,
      title: topic.normalizedTitle || topic.rawPrompt,
      currentMastery: Math.round(currentMastery),
      breadth: Math.round(topic.topicProfile?.breadthScore ?? 0),
      depth: Math.round(topic.topicProfile?.depthScore ?? 0),
      confidence: Math.round(topic.topicProfile?.confidenceScore ?? 0),
      totalImprovement,
      totalCourses: topic.courses.length,
      startedAt: topic.diagnostics[0]?.createdAt?.toISOString() ?? topic.createdAt.toISOString(),
      timeline,
      courses,
    });
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
