import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth-utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    await getCurrentUserId();
    const { groupId } = await params;

    const posts = await prisma.discussionPost.findMany({
      where: { groupId, parentId: null },
      include: {
        user: { select: { id: true, name: true, image: true, level: true } },
        replies: {
          include: {
            user: { select: { id: true, name: true, image: true, level: true } },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      posts: posts.map((p) => ({
        id: p.id,
        content: p.content,
        user: p.user,
        createdAt: p.createdAt.toISOString(),
        replies: p.replies.map((r) => ({
          id: r.id,
          content: r.content,
          user: r.user,
          createdAt: r.createdAt.toISOString(),
        })),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch posts:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const userId = await getCurrentUserId();
    const { groupId } = await params;
    const { content, parentId } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json({ error: "Content required" }, { status: 400 });
    }

    const member = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });

    if (!member) {
      return NextResponse.json({ error: "Must be a member to post" }, { status: 403 });
    }

    const post = await prisma.discussionPost.create({
      data: {
        groupId,
        userId,
        parentId: parentId || null,
        content: content.trim(),
      },
      include: {
        user: { select: { id: true, name: true, image: true, level: true } },
      },
    });

    return NextResponse.json({
      id: post.id,
      content: post.content,
      user: post.user,
      createdAt: post.createdAt.toISOString(),
      replies: [],
    });
  } catch (error) {
    console.error("Failed to create post:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
