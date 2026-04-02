import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";
import crypto from "crypto";

export async function GET(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter"); // "mine" | "all"

    const groups = filter === "mine"
      ? await prisma.studyGroup.findMany({
          where: { members: { some: { userId } } },
          include: { members: { select: { userId: true } }, _count: { select: { members: true, posts: true } } },
          orderBy: { createdAt: "desc" },
        })
      : await prisma.studyGroup.findMany({
          include: { members: { select: { userId: true } }, _count: { select: { members: true, posts: true } } },
          orderBy: { createdAt: "desc" },
          take: 50,
        });

    return NextResponse.json({
      groups: groups.map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        topic: g.topic,
        inviteCode: g.inviteCode,
        memberCount: g._count.members,
        postCount: g._count.posts,
        isMember: g.members.some((m) => m.userId === userId),
        createdAt: g.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch groups:", error);
    return NextResponse.json({ error: "Failed to fetch groups" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { name, description, topic } = await request.json();

    if (!name?.trim() || !topic?.trim()) {
      return NextResponse.json({ error: "Name and topic are required" }, { status: 400 });
    }

    const inviteCode = crypto.randomBytes(4).toString("hex");

    const group = await prisma.studyGroup.create({
      data: {
        name: name.trim(),
        description: description?.trim() || "",
        topic: topic.trim(),
        inviteCode,
        createdById: userId,
        members: {
          create: { userId, role: "owner" },
        },
      },
    });

    return NextResponse.json(group);
  } catch (error) {
    console.error("Failed to create group:", error);
    return NextResponse.json({ error: "Failed to create group" }, { status: 500 });
  }
}
