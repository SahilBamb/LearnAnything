import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getOpenAI, MODEL } from "@/lib/ai";

const STYLES: Record<string, string> = {
  analogy:
    "Re-explain this lesson using vivid real-world analogies and metaphors. Make abstract concepts concrete by comparing them to everyday experiences.",
  eli5:
    "Re-explain this lesson as if teaching a curious 10-year-old. Use simple language, short sentences, and fun examples. Avoid jargon.",
  formal:
    "Re-explain this lesson in a formal, academic tone with precise terminology, structured arguments, and scholarly rigor. Include definitions for key terms.",
  visual:
    "Re-explain this lesson using highly descriptive, visual language. Use spatial metaphors, diagrams described in text, and step-by-step walkthroughs that the reader can picture mentally.",
  socratic:
    "Re-explain this lesson using the Socratic method. Present the ideas as a series of guiding questions and answers that lead the reader to discover the concepts themselves.",
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await params;
    const body = await request.json();
    const style: string = body.style || "analogy";

    if (!STYLES[style]) {
      return NextResponse.json(
        { error: `Invalid style. Choose from: ${Object.keys(STYLES).join(", ")}` },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          select: { title: true, description: true },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const styleInstruction = STYLES[style];

    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.6,
      max_tokens: 4096,
      messages: [
        {
          role: "system",
          content: `You are an expert educator who can explain any concept in multiple different teaching styles. You always produce clear, well-structured Markdown content.`,
        },
        {
          role: "user",
          content: `Here is a lesson titled "${lesson.title}" from the section "${lesson.section.title}" (${lesson.section.description}).

Original lesson content:
---
${lesson.contentMarkdown}
---

${styleInstruction}

Important rules:
- Keep the same scope and depth of content (don't omit or add topics)
- Use Markdown formatting with headers, bold, code blocks as appropriate
- The re-explanation should be roughly the same length as the original
- Do NOT include any preamble like "Here's the lesson explained differently" — just output the lesson content directly`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "Failed to generate explanation" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      lessonId,
      style,
      content,
    });
  } catch (error) {
    console.error("Failed to explain differently:", error);
    return NextResponse.json(
      { error: "Failed to generate explanation" },
      { status: 500 }
    );
  }
}
