import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateDiagnostic } from "@/lib/ai-service";
import { getCurrentUserId } from "@/lib/auth-utils";
import { rateLimit } from "@/lib/rate-limit";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    const topics = await prisma.topic.findMany({
      where: { userId },
      include: { topicProfile: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(topics);
  } catch (error) {
    console.error("Failed to fetch topics:", error);
    return NextResponse.json(
      { error: "Failed to fetch topics" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const rl = rateLimit(`topic:${userId}`, 5, 60000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
    }

    const { topicPrompt, priorKnowledge } = await request.json();

    if (!topicPrompt || !priorKnowledge) {
      return NextResponse.json(
        { error: "topicPrompt and priorKnowledge are required" },
        { status: 400 }
      );
    }

    const topic = await prisma.topic.create({
      data: {
        userId,
        rawPrompt: topicPrompt,
        status: "diagnostic_generating",
      },
    });

    await prisma.priorKnowledge.create({
      data: { topicId: topic.id, rawText: priorKnowledge },
    });

    await prisma.topicProfile.create({
      data: { topicId: topic.id },
    });

    const result = await generateDiagnostic(topicPrompt, priorKnowledge);

    await prisma.topic.update({
      where: { id: topic.id },
      data: {
        normalizedTitle: result.normalizedTopicTitle,
        normalizedDescription: result.normalizedTopicDescription,
        subjectDomain: result.subjectDomain,
        scopeScore: result.scopeScore,
        difficultyEstimate: result.difficultyEstimate,
      },
    });

    const diagnostic = await prisma.diagnostic.create({
      data: {
        topicId: topic.id,
        questionsJson: JSON.stringify(result.diagnosticQuestions),
        status: "generated",
      },
    });

    await prisma.topic.update({
      where: { id: topic.id },
      data: { status: "diagnostic_ready" },
    });

    return NextResponse.json({
      topicId: topic.id,
      diagnosticId: diagnostic.id,
      status: "diagnostic_ready",
    });
  } catch (error) {
    console.error("Failed to create topic:", error);
    return NextResponse.json(
      { error: "Failed to create topic" },
      { status: 500 }
    );
  }
}
