import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getOpenAI, MODEL } from "@/lib/ai";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  const { lessonId } = await params;

  const flashcards = await prisma.flashcard.findMany({
    where: { lessonId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(flashcards);
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await params;

    const existing = await prisma.flashcard.count({ where: { lessonId } });
    if (existing > 0) {
      const cards = await prisma.flashcard.findMany({
        where: { lessonId },
        orderBy: { createdAt: "asc" },
      });
      return NextResponse.json(cards);
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: { select: { title: true } },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.4,
      max_tokens: 2048,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You generate study flashcards from lesson content. Output valid JSON only.",
        },
        {
          role: "user",
          content: `Generate 4-6 flashcards from this lesson for spaced repetition review.

Lesson: "${lesson.title}" (Section: "${lesson.section.title}")

Content:
${lesson.contentMarkdown}

Rules:
- Each card should test ONE specific concept, definition, or fact
- "front" is a clear question or prompt
- "back" is a concise, accurate answer (1-3 sentences)
- Cover the most important concepts from the lesson
- Mix question types: definitions, explanations, comparisons, applications
- Do NOT create trivial or obvious cards

Respond with JSON: { "cards": [{ "front": "...", "back": "..." }] }`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      return NextResponse.json(
        { error: "Failed to generate flashcards" },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(raw);
    const cards: { front: string; back: string }[] = parsed.cards || [];

    const created = await Promise.all(
      cards.map((card) =>
        prisma.flashcard.create({
          data: {
            lessonId,
            front: card.front,
            back: card.back,
          },
        })
      )
    );

    return NextResponse.json(created);
  } catch (error) {
    console.error("Failed to generate flashcards:", error);
    return NextResponse.json(
      { error: "Failed to generate flashcards" },
      { status: 500 }
    );
  }
}
