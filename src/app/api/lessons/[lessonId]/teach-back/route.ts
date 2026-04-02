import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getOpenAI } from "@/lib/ai";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await params;
    const { explanation } = await request.json();

    if (!explanation?.trim()) {
      return NextResponse.json(
        { error: "Explanation is required" },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { title: true, contentMarkdown: true, keyTakeawaysJson: true },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const response = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You evaluate how well a student understands a lesson by analyzing their teach-back explanation. Be encouraging but honest. Output valid JSON only.`,
        },
        {
          role: "user",
          content: `Lesson Title: "${lesson.title}"

Lesson Content:
${lesson.contentMarkdown}

${lesson.keyTakeawaysJson ? `Key Takeaways: ${lesson.keyTakeawaysJson}` : ""}

Student's Explanation:
"${explanation}"

Evaluate the student's understanding on a 0-100 scale.

Respond with JSON:
{
  "score": <number 0-100>,
  "feedback": "<2-3 sentences analyzing their explanation, what they got right, what's missing>",
  "corrections": ["<specific misconception or gap 1>", "<gap 2>"],
  "encouragement": "<one positive, motivating sentence about what they did well>"
}

If the explanation is off-topic or nonsensical, give a low score with helpful redirection.
If they clearly understand the core concepts, give a high score even if phrasing is imperfect.
The corrections array should be empty if the explanation is solid.`,
        },
      ],
    });

    const content = response.choices[0].message.content ?? "{}";
    const result = JSON.parse(content);

    return NextResponse.json({
      score: Math.min(100, Math.max(0, result.score ?? 0)),
      feedback: result.feedback ?? "Could not evaluate.",
      corrections: Array.isArray(result.corrections) ? result.corrections : [],
      encouragement: result.encouragement ?? "",
    });
  } catch (error) {
    console.error("Teach-back evaluation failed:", error);
    return NextResponse.json(
      { error: "Failed to evaluate explanation" },
      { status: 500 }
    );
  }
}
