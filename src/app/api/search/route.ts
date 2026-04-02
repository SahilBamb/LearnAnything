import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function GET(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim().toLowerCase();

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const topics = await prisma.topic.findMany({
      where: {
        userId,
        OR: [
          { normalizedTitle: { contains: query } },
          { rawPrompt: { contains: query } },
        ],
      },
      select: {
        id: true,
        normalizedTitle: true,
        rawPrompt: true,
        topicProfile: { select: { latestMasteryScore: true } },
      },
      take: 5,
    });

    const lessons = await prisma.lesson.findMany({
      where: {
        section: {
          course: {
            topic: { userId },
          },
        },
        OR: [
          { title: { contains: query } },
          { contentMarkdown: { contains: query } },
        ],
      },
      select: {
        id: true,
        title: true,
        section: {
          select: {
            id: true,
            title: true,
            course: {
              select: {
                id: true,
                topicId: true,
                topic: {
                  select: { normalizedTitle: true, rawPrompt: true },
                },
              },
            },
          },
        },
      },
      take: 8,
    });

    const notes = await prisma.lessonNote.findMany({
      where: {
        userId,
        content: { contains: query },
      },
      select: {
        id: true,
        content: true,
        lesson: {
          select: {
            id: true,
            title: true,
            section: {
              select: {
                course: {
                  select: {
                    topicId: true,
                    topic: {
                      select: { normalizedTitle: true, rawPrompt: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
      take: 5,
    });

    const problems = await prisma.sectionProblem.findMany({
      where: {
        section: {
          course: {
            topic: { userId },
          },
        },
        prompt: { contains: query },
      },
      select: {
        id: true,
        prompt: true,
        section: {
          select: {
            id: true,
            title: true,
            course: {
              select: {
                topicId: true,
                topic: {
                  select: { normalizedTitle: true, rawPrompt: true },
                },
              },
            },
          },
        },
      },
      take: 5,
    });

    const results = [
      ...topics.map((t) => ({
        type: "topic" as const,
        id: t.id,
        title: t.normalizedTitle || t.rawPrompt,
        subtitle: `Mastery: ${Math.round(t.topicProfile?.latestMasteryScore ?? 0)}%`,
        href: `/learn/${t.id}`,
      })),
      ...lessons.map((l) => ({
        type: "lesson" as const,
        id: l.id,
        title: l.title,
        subtitle: `${l.section.course.topic.normalizedTitle || l.section.course.topic.rawPrompt} → ${l.section.title}`,
        href: `/learn/${l.section.course.topicId}`,
      })),
      ...notes.map((n) => ({
        type: "note" as const,
        id: n.id,
        title: n.lesson.title,
        subtitle: n.content.length > 80 ? n.content.slice(0, 80) + "…" : n.content,
        href: `/learn/${n.lesson.section.course.topicId}`,
      })),
      ...problems.map((p) => ({
        type: "problem" as const,
        id: p.id,
        title: p.prompt.length > 60 ? p.prompt.slice(0, 60) + "…" : p.prompt,
        subtitle: `${p.section.course.topic.normalizedTitle || p.section.course.topic.rawPrompt} → ${p.section.title}`,
        href: `/learn/${p.section.course.topicId}`,
      })),
    ];

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search failed:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}
