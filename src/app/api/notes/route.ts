import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { lessonId, content } = await request.json();

    if (!lessonId || content === undefined) {
      return NextResponse.json(
        { error: "lessonId and content are required" },
        { status: 400 }
      );
    }

    const note = await prisma.lessonNote.upsert({
      where: {
        lessonId_userId: { lessonId, userId },
      },
      update: { content },
      create: {
        lessonId,
        userId,
        content,
      },
    });

    return NextResponse.json(note);
  } catch (error) {
    console.error("Failed to save note:", error);
    return NextResponse.json(
      { error: "Failed to save note" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get("lessonId");

    if (!lessonId) {
      return NextResponse.json(
        { error: "lessonId query parameter is required" },
        { status: 400 }
      );
    }

    const note = await prisma.lessonNote.findUnique({
      where: {
        lessonId_userId: { lessonId, userId },
      },
    });

    return NextResponse.json(note);
  } catch (error) {
    console.error("Failed to fetch note:", error);
    return NextResponse.json(
      { error: "Failed to fetch note" },
      { status: 500 }
    );
  }
}
