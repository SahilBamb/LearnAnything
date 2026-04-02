import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";
import { getOpenAI, MODEL } from "@/lib/ai";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get("topicId");

    const messages = await prisma.chatMessage.findMany({
      where: { userId, topicId: topicId || undefined },
      orderBy: { createdAt: "asc" },
      take: 100,
      select: { id: true, role: true, content: true, createdAt: true, topicId: true },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Failed to fetch chat:", error);
    return NextResponse.json({ error: "Failed to fetch chat" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const rl = rateLimit(`chat:${userId}`, 20, 60000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many messages. Please slow down." }, { status: 429 });
    }

    const { message, topicId } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    let topicContext = "";
    if (topicId) {
      const topic = await prisma.topic.findFirst({
        where: { id: topicId, userId },
        include: {
          topicProfile: true,
          courses: {
            orderBy: { versionNumber: "desc" },
            take: 1,
            include: {
              sections: {
                include: { lessons: { select: { title: true } } },
              },
            },
          },
        },
      });
      if (topic) {
        const course = topic.courses[0];
        const lessons = course?.sections.flatMap((s) =>
          s.lessons.map((l) => l.title)
        ) ?? [];
        topicContext = `\n\nThe student is studying: "${topic.normalizedTitle || topic.rawPrompt}"
Current mastery: ${Math.round(topic.topicProfile?.latestMasteryScore ?? 0)}%
${course ? `Current course: "${course.title}" with lessons: ${lessons.join(", ")}` : "No course yet."}`;
      }
    }

    const history = await prisma.chatMessage.findMany({
      where: { userId, topicId: topicId || undefined },
      orderBy: { createdAt: "desc" },
      take: 12,
      select: { role: true, content: true },
    });

    await prisma.chatMessage.create({
      data: { userId, topicId: topicId || null, role: "user", content: message.trim() },
    });

    const systemPrompt = `You are an AI study buddy on LearnAnything, a personalized learning platform. You help students learn effectively through conversation.${topicContext}

Guidelines:
- Be encouraging, patient, and conversational
- Use Socratic questioning when appropriate — guide discovery rather than just giving answers
- Reference the student's current topic and mastery level when relevant
- Suggest study techniques (spaced repetition, active recall, teach-back)
- Keep responses concise (under 250 words) unless asked for more
- Use Markdown for formatting when helpful`;

    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...history.reverse().map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user", content: message.trim() },
    ];

    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.6,
      max_tokens: 1024,
      messages,
    });

    const answer = response.choices[0]?.message?.content || "I'm not sure how to answer that. Could you rephrase?";

    await prisma.chatMessage.create({
      data: { userId, topicId: topicId || null, role: "assistant", content: answer },
    });

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Study buddy failed:", error);
    return NextResponse.json({ error: "Failed to respond" }, { status: 500 });
  }
}
