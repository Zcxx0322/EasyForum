import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET: Check if user liked a post/comment, or get like count
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get("postId");
  const commentId = searchParams.get("commentId");

  if (!postId && !commentId) {
    return NextResponse.json({ error: "缺少参数" }, { status: 400 });
  }

  const count = await prisma.like.count({
    where: { postId: postId || undefined, commentId: commentId || undefined },
  });

  return NextResponse.json({ count });
}

// POST: Toggle like
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const body = await req.json();
  const { postId, commentId } = body;

  if (!postId && !commentId) {
    return NextResponse.json({ error: "缺少 postId 或 commentId" }, { status: 400 });
  }

  // Check if already liked
  const existing = await prisma.like.findFirst({
    where: {
      userId: session.user.id,
      postId: postId || null,
      commentId: commentId || null,
    },
  });

  if (existing) {
    // Unlike
    await prisma.like.delete({ where: { id: existing.id } });
    return NextResponse.json({ liked: false });
  }

  // Like
  await prisma.like.create({
    data: {
      userId: session.user.id,
      postId: postId || null,
      commentId: commentId || null,
    },
  });

  // Create notification for post/comment owner (only on first like, not on re-like)
  if (postId) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { userId: true, slug: true },
    });
    if (post && post.userId !== session.user.id) {
      // Check if a LIKE notification already exists for this post
      const existingNotif = await prisma.notification.findFirst({
        where: { userId: post.userId, type: "LIKE", postId },
        orderBy: { createdAt: "desc" },
      });
      // Only create if no recent notification (within 1 hour) for the same post
      const oneHourAgo = new Date(Date.now() - 3600000);
      if (
        !existingNotif ||
        existingNotif.createdAt < oneHourAgo
      ) {
        await prisma.notification.create({
          data: {
            userId: post.userId,
            type: "LIKE",
            message: `${session.user.name || "有人"} 赞了你的帖子`,
            link: `/p/${post.slug}`,
            postId,
          },
        });
      }
    }
  }

  if (commentId) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { userId: true, post: { select: { id: true, slug: true } } },
    });
    if (comment && comment.userId !== session.user.id) {
      // Check if a LIKE notification already exists for this comment
      const existingNotif = await prisma.notification.findFirst({
        where: { userId: comment.userId, type: "LIKE", postId: comment.post.id },
        orderBy: { createdAt: "desc" },
      });
      const oneHourAgo = new Date(Date.now() - 3600000);
      if (
        !existingNotif ||
        existingNotif.createdAt < oneHourAgo
      ) {
        await prisma.notification.create({
          data: {
            userId: comment.userId,
            type: "LIKE",
            message: `${session.user.name || "有人"} 赞了你的回复`,
            link: `/p/${comment.post.slug}`,
            postId: comment.post.id,
          },
        });
      }
    }
  }

  return NextResponse.json({ liked: true });
}
