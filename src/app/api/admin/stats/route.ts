import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const [
      totalUsers,
      totalTopics,
      totalCourses,
      totalLessons,
      totalFlashcards,
      totalReviews,
      totalGroups,
      totalPosts,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.topic.count(),
      prisma.course.count(),
      prisma.lesson.count(),
      prisma.flashcard.count(),
      prisma.flashcardReview.count(),
      prisma.studyGroup.count(),
      prisma.discussionPost.count(),
    ]);

    const xpAgg = await prisma.xpEvent.aggregate({ _sum: { amount: true } });
    const totalXpAwarded = xpAgg._sum.amount || 0;

    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, name: true, email: true, createdAt: true, level: true, totalXp: true },
    });

    return NextResponse.json({
      totalUsers,
      totalTopics,
      totalCourses,
      totalLessons,
      totalFlashcards,
      totalXpAwarded,
      totalReviews,
      totalGroups,
      totalPosts,
      recentUsers: recentUsers.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
