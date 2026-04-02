import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function sm2(
  quality: number,
  repetitions: number,
  easeFactor: number,
  interval: number
): { repetitions: number; easeFactor: number; interval: number } {
  let newReps = repetitions;
  let newEF = easeFactor;
  let newInterval = interval;

  if (quality >= 3) {
    if (newReps === 0) {
      newInterval = 1;
    } else if (newReps === 1) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * easeFactor);
    }
    newReps += 1;
  } else {
    newReps = 0;
    newInterval = 1;
  }

  newEF = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (newEF < 1.3) newEF = 1.3;

  return { repetitions: newReps, easeFactor: newEF, interval: newInterval };
}

export async function GET() {
  try {
    const now = new Date();

    const dueCards = await prisma.flashcard.findMany({
      where: {
        nextReview: { lte: now },
      },
      include: {
        lesson: {
          select: {
            title: true,
            section: {
              select: {
                title: true,
                course: {
                  select: {
                    topic: {
                      select: {
                        id: true,
                        normalizedTitle: true,
                        rawPrompt: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { nextReview: "asc" },
      take: 50,
    });

    const cards = dueCards.map((card) => ({
      id: card.id,
      front: card.front,
      back: card.back,
      easeFactor: card.easeFactor,
      interval: card.interval,
      repetitions: card.repetitions,
      lessonTitle: card.lesson.title,
      sectionTitle: card.lesson.section.title,
      topicId: card.lesson.section.course.topic.id,
      topicTitle:
        card.lesson.section.course.topic.normalizedTitle ||
        card.lesson.section.course.topic.rawPrompt,
    }));

    const totalDue = await prisma.flashcard.count({
      where: { nextReview: { lte: now } },
    });

    const totalCards = await prisma.flashcard.count();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const reviewedToday = await prisma.flashcardReview.count({
      where: { createdAt: { gte: todayStart } },
    });

    return NextResponse.json({
      cards,
      totalDue,
      totalCards,
      reviewedToday,
    });
  } catch (error) {
    console.error("Failed to fetch review cards:", error);
    return NextResponse.json(
      { error: "Failed to fetch review cards" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { flashcardId, quality } = body;

    if (!flashcardId || quality === undefined || quality < 0 || quality > 5) {
      return NextResponse.json(
        { error: "flashcardId and quality (0-5) are required" },
        { status: 400 }
      );
    }

    const card = await prisma.flashcard.findUnique({
      where: { id: flashcardId },
    });

    if (!card) {
      return NextResponse.json(
        { error: "Flashcard not found" },
        { status: 404 }
      );
    }

    const { repetitions, easeFactor, interval } = sm2(
      quality,
      card.repetitions,
      card.easeFactor,
      card.interval
    );

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    await prisma.flashcardReview.create({
      data: { flashcardId, quality },
    });

    const updated = await prisma.flashcard.update({
      where: { id: flashcardId },
      data: {
        repetitions,
        easeFactor,
        interval,
        nextReview,
      },
    });

    return NextResponse.json({
      id: updated.id,
      easeFactor: updated.easeFactor,
      interval: updated.interval,
      repetitions: updated.repetitions,
      nextReview: updated.nextReview.toISOString(),
    });
  } catch (error) {
    console.error("Failed to record review:", error);
    return NextResponse.json(
      { error: "Failed to record review" },
      { status: 500 }
    );
  }
}
