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
        courses: { orderBy: { versionNumber: "desc" }, take: 1 },
      },
    });

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });

    const mastery = Math.round(topic.topicProfile?.latestMasteryScore ?? 0);
    const coursesCompleted = topic.courses.length;
    const topicTitle = topic.normalizedTitle || topic.rawPrompt;
    const userName = user?.name || "Learner";
    const date = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return NextResponse.json({
      userName,
      topicTitle,
      mastery,
      coursesCompleted,
      date,
      topicId,
    });
  } catch (error) {
    console.error("Certificate data failed:", error);
    return NextResponse.json(
      { error: "Failed to load certificate data" },
      { status: 500 }
    );
  }
}
