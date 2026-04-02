import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ topicId: string }> }
) {
  try {
    const { topicId } = await params;

    const diagnostic = await prisma.diagnostic.findFirst({
      where: { topicId },
      orderBy: { createdAt: "desc" },
      include: { responses: true },
    });

    if (!diagnostic) {
      return NextResponse.json(
        { error: "No diagnostic found for this topic" },
        { status: 404 }
      );
    }

    return NextResponse.json(diagnostic);
  } catch (error) {
    console.error("Failed to fetch diagnostic:", error);
    return NextResponse.json(
      { error: "Failed to fetch diagnostic" },
      { status: 500 }
    );
  }
}
