import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const userId = await getCurrentUserId();
    const { groupId } = await params;

    const group = await prisma.studyGroup.findUnique({ where: { id: groupId } });
    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const existing = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });

    if (existing) {
      return NextResponse.json({ message: "Already a member" });
    }

    await prisma.groupMember.create({
      data: { groupId, userId, role: "member" },
    });

    return NextResponse.json({ message: "Joined successfully" });
  } catch (error) {
    console.error("Failed to join group:", error);
    return NextResponse.json({ error: "Failed to join" }, { status: 500 });
  }
}
