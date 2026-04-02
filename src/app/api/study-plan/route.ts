import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";
import { getOpenAI, MODEL } from "@/lib/ai";
import { rateLimit } from "@/lib/rate-limit";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    const plans = await prisma.studyPlan.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return NextResponse.json({
      plans: plans.map((p) => ({
        ...p,
        goals: JSON.parse(p.goalsJson),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch plans:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const rl = rateLimit(`splan:${userId}`, 5, 60000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests. Please wait." }, { status: 429 });
    }

    const { days } = await request.json();
    const durationDays = Math.min(30, Math.max(1, days || 7));

    const topics = await prisma.topic.findMany({
      where: { userId },
      include: {
        topicProfile: true,
        courses: {
          orderBy: { versionNumber: "desc" },
          take: 1,
          include: { sections: { include: { lessons: { select: { title: true } } } } },
        },
      },
    });

    if (topics.length === 0) {
      return NextResponse.json({ error: "Start a topic first" }, { status: 400 });
    }

    const topicContext = topics.map((t) => {
      const mastery = Math.round(t.topicProfile?.latestMasteryScore ?? 0);
      const lessons = t.courses[0]?.sections.flatMap((s) => s.lessons.map((l) => l.title)) ?? [];
      return `- "${t.normalizedTitle || t.rawPrompt}" (${mastery}% mastery, ${lessons.length} lessons)`;
    }).join("\n");

    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You create personalized daily study plans. Output valid JSON only.",
        },
        {
          role: "user",
          content: `Create a ${durationDays}-day study plan for this student.

Their topics:
${topicContext}

Generate a plan with 2-4 tasks per day. Tasks can be: "review" (flashcards), "study" (lesson), "practice" (problems), "exam" (final exam), or "explore" (new topic).

Respond with JSON:
{
  "title": "<plan title>",
  "goals": [
    {
      "day": 1,
      "tasks": [
        { "type": "study", "description": "<what to do>", "topicTitle": "<topic name>" }
      ]
    }
  ]
}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const result = JSON.parse(content);

    const today = new Date().toISOString().slice(0, 10);
    const plan = await prisma.studyPlan.create({
      data: {
        userId,
        title: result.title || `${durationDays}-Day Study Plan`,
        goalsJson: JSON.stringify(result.goals || []),
        durationDays,
        startDate: today,
      },
    });

    return NextResponse.json({
      ...plan,
      goals: result.goals || [],
    });
  } catch (error) {
    console.error("Failed to create plan:", error);
    return NextResponse.json({ error: "Failed to create plan" }, { status: 500 });
  }
}
