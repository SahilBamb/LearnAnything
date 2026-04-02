import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";
import { xpProgress, ACHIEVEMENTS, getAchievementDef } from "@/lib/gamification";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        totalXp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveDate: true,
      },
    });

    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const isActiveToday = user.lastActiveDate === today;
    const streakAlive = user.lastActiveDate === today || user.lastActiveDate === yesterday;
    const displayStreak = streakAlive ? user.currentStreak : 0;

    const progress = xpProgress(user.totalXp);

    const unlockedRows = await prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true, unlockedAt: true },
      orderBy: { unlockedAt: "desc" },
    });

    const unlocked = unlockedRows.map((row) => ({
      ...getAchievementDef(row.achievementId),
      unlockedAt: row.unlockedAt.toISOString(),
    }));

    const locked = ACHIEVEMENTS.filter(
      (a) => !unlockedRows.some((r) => r.achievementId === a.id)
    );

    const todayStart = new Date(today + "T00:00:00.000Z");
    const todayXp = await prisma.xpEvent.aggregate({
      where: { userId, createdAt: { gte: todayStart } },
      _sum: { amount: true },
    });

    return NextResponse.json({
      totalXp: user.totalXp,
      ...progress,
      streak: displayStreak,
      longestStreak: user.longestStreak,
      isActiveToday,
      todayXp: todayXp._sum.amount ?? 0,
      achievements: { unlocked, locked },
    });
  } catch (error) {
    console.error("Failed to fetch gamification:", error);
    return NextResponse.json(
      { error: "Failed to fetch gamification data" },
      { status: 500 }
    );
  }
}
