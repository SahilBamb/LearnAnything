import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getOpenAI, MODEL } from "@/lib/ai";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await params;
    const body = await request.json();
    const question: string = body.question?.trim();
    const history: { role: "user" | "assistant"; content: string }[] =
      body.history || [];

    if (!question) {
      return NextResponse.json(
        { error: "Question is required" },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          select: {
            title: true,
            description: true,
            learningObjectivesJson: true,
            course: {
              select: { title: true, summary: true },
            },
          },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const systemPrompt = `You are a helpful, patient tutor assisting a student who is studying "${lesson.section.course.title}". 

The student is currently reading the lesson "${lesson.title}" in the section "${lesson.section.title}" (${lesson.section.description}).

Here is the lesson content they are reading:
---
${lesson.contentMarkdown}
---

Rules:
- Answer questions about this lesson clearly and concisely
- If the question is about a concept from the lesson, explain it thoroughly
- If the student seems confused, try a different angle or use an analogy
- You may reference other parts of the course for context but focus on this lesson
- Keep responses focused and under 300 words unless the student asks for more detail
- Use Markdown formatting for clarity`;

    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...history.slice(-8),
      { role: "user", content: question },
    ];

    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.5,
      max_tokens: 1024,
      messages,
    });

    const answer = response.choices[0]?.message?.content;
    if (!answer) {
      return NextResponse.json(
        { error: "Failed to generate answer" },
        { status: 500 }
      );
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Failed to answer question:", error);
    return NextResponse.json(
      { error: "Failed to generate answer" },
      { status: 500 }
    );
  }
}
