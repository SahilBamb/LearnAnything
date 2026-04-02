import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";
import { getOpenAI, MODEL } from "@/lib/ai";
import { rateLimit } from "@/lib/rate-limit";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    const paths = await prisma.learningPath.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      paths: paths.map((p) => ({
        ...p,
        topics: JSON.parse(p.topicsJson),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch paths:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const rl = rateLimit(`lpath:${userId}`, 5, 60000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests. Please wait." }, { status: 429 });
    }

    const { goal } = await request.json();

    if (!goal?.trim()) {
      return NextResponse.json({ error: "Goal is required" }, { status: 400 });
    }

    const existingTopics = await prisma.topic.findMany({
      where: { userId },
      select: { normalizedTitle: true, rawPrompt: true, topicProfile: { select: { latestMasteryScore: true } } },
    });

    const existingContext = existingTopics.length > 0
      ? `\nThe student already studies: ${existingTopics.map((t) => `"${t.normalizedTitle || t.rawPrompt}" (${Math.round(t.topicProfile?.latestMasteryScore ?? 0)}% mastery)`).join(", ")}`
      : "";

    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You create structured learning paths. Output valid JSON only.",
        },
        {
          role: "user",
          content: `Create a learning path for this goal: "${goal}"${existingContext}

Generate a structured sequence of 4-8 topics to study in order. Each topic should build on the previous.

Respond with JSON:
{
  "title": "<learning path title>",
  "description": "<1-2 sentence description>",
  "topics": [
    { "title": "<topic name>", "description": "<why this topic>", "order": 1 }
  ]
}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const result = JSON.parse(content);

    const path = await prisma.learningPath.create({
      data: {
        userId,
        title: result.title || goal,
        description: result.description || "",
        topicsJson: JSON.stringify(result.topics || []),
      },
    });

    return NextResponse.json({
      ...path,
      topics: result.topics || [],
    });
  } catch (error) {
    console.error("Failed to create path:", error);
    return NextResponse.json({ error: "Failed to create path" }, { status: 500 });
  }
}
