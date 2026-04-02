import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    const topics = await prisma.topic.findMany({
      where: { userId },
      include: {
        topicProfile: true,
        courses: {
          select: {
            id: true,
            versionNumber: true,
            status: true,
            sections: {
              select: {
                lessons: { select: { id: true } },
                problems: { select: { id: true } },
              },
            },
          },
        },
        masteryHistory: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const totalTopics = topics.length;
    const totalCourses = topics.reduce((sum, t) => sum + t.courses.length, 0);
    const totalLessons = topics.reduce(
      (sum, t) =>
        sum +
        t.courses.reduce(
          (cs, c) =>
            cs + c.sections.reduce((ss, s) => ss + s.lessons.length, 0),
          0
        ),
      0
    );
    const totalProblems = topics.reduce(
      (sum, t) =>
        sum +
        t.courses.reduce(
          (cs, c) =>
            cs + c.sections.reduce((ss, s) => ss + s.problems.length, 0),
          0
        ),
      0
    );

    const masteryScores = topics
      .map((t) => t.topicProfile?.latestMasteryScore ?? 0)
      .filter((s) => s > 0);
    const averageMastery =
      masteryScores.length > 0
        ? Math.round(
            masteryScores.reduce((a, b) => a + b, 0) / masteryScores.length
          )
        : 0;

    const highestMasteryTopic = topics.reduce<{
      title: string;
      score: number;
      id: string;
    } | null>((best, t) => {
      const score = t.topicProfile?.latestMasteryScore ?? 0;
      if (!best || score > best.score) {
        return {
          title: t.normalizedTitle || t.rawPrompt,
          score: Math.round(score),
          id: t.id,
        };
      }
      return best;
    }, null);

    const recentActivity = await prisma.masteryHistory.findMany({
      where: {
        topic: { userId },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        topic: {
          select: { id: true, normalizedTitle: true, rawPrompt: true },
        },
      },
    });

    const activity = recentActivity.map((entry) => ({
      id: entry.id,
      topicId: entry.topic.id,
      topicTitle: entry.topic.normalizedTitle || entry.topic.rawPrompt,
      type: entry.sourceType,
      score: Math.round(entry.score),
      date: entry.createdAt.toISOString(),
    }));

    const topicSummaries = topics.map((t) => ({
      id: t.id,
      title: t.normalizedTitle || t.rawPrompt,
      mastery: Math.round(t.topicProfile?.latestMasteryScore ?? 0),
      courseCount: t.courses.length,
      status: t.status,
    }));

    return NextResponse.json({
      totalTopics,
      totalCourses,
      totalLessons,
      totalProblems,
      averageMastery,
      highestMasteryTopic,
      recentActivity: activity,
      topics: topicSummaries,
    });
  } catch (error) {
    console.error("Failed to fetch dashboard:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
