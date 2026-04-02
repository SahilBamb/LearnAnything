import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";
import { getOpenAI, MODEL } from "@/lib/ai";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ topicId: string }> }
) {
  try {
    const userId = await getCurrentUserId();
    const { topicId } = await params;

    const topic = await prisma.topic.findFirst({
      where: { id: topicId, userId },
      include: {
        courses: {
          orderBy: { versionNumber: "desc" },
          take: 1,
          include: {
            sections: {
              include: {
                lessons: {
                  select: { title: true, contentMarkdown: true, keyTakeawaysJson: true },
                },
              },
            },
          },
        },
      },
    });

    if (!topic || topic.courses.length === 0) {
      return NextResponse.json({ error: "No course found" }, { status: 404 });
    }

    const course = topic.courses[0];
    const lessonSummaries = course.sections.flatMap((s) =>
      s.lessons.map((l) => `${s.title} > ${l.title}: ${(l.keyTakeawaysJson ? JSON.parse(l.keyTakeawaysJson).join("; ") : l.contentMarkdown.slice(0, 200))}`)
    );

    const response = await getOpenAI().chat.completions.create({
      model: MODEL,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You generate knowledge graph data from course content. Output valid JSON only.",
        },
        {
          role: "user",
          content: `Given this course on "${topic.normalizedTitle || topic.rawPrompt}", extract key concepts and their relationships for a knowledge graph.

Lesson summaries:
${lessonSummaries.join("\n")}

Generate 8-15 concept nodes and their connections. Each node is a key concept, each edge shows how concepts relate.

Respond with JSON:
{
  "nodes": [
    { "id": "1", "label": "<concept name>", "group": "<section/category>" }
  ],
  "edges": [
    { "from": "1", "to": "2", "label": "<relationship>" }
  ]
}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const graph = JSON.parse(content);

    return NextResponse.json({
      nodes: graph.nodes || [],
      edges: graph.edges || [],
    });
  } catch (error) {
    console.error("Knowledge graph failed:", error);
    return NextResponse.json({ error: "Failed to generate graph" }, { status: 500 });
  }
}
