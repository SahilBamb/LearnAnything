import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const userId = await getCurrentUserId();
    const { groupId } = await params;

    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, image: true, level: true, totalXp: true },
            },
          },
          orderBy: { joinedAt: "asc" },
        },
        _count: { select: { posts: true } },
      },
    });

    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const isMember = group.members.some((m) => m.userId === userId);

    return NextResponse.json({
      id: group.id,
      name: group.name,
      description: group.description,
      topic: group.topic,
      inviteCode: group.inviteCode,
      postCount: group._count.posts,
      isMember,
      members: group.members.map((m) => ({
        id: m.user.id,
        name: m.user.name,
        image: m.user.image,
        level: m.user.level,
        xp: m.user.totalXp,
        role: m.role,
        joinedAt: m.joinedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch group:", error);
    return NextResponse.json({ error: "Failed to fetch group" }, { status: 500 });
  }
}
