import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCommentSchema } from "@/lib/validations";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get("postId");
  const userId = searchParams.get("userId");

  if (!postId && !userId) {
    return NextResponse.json({ error: "缺少 postId 或 userId 参数" }, { status: 400 });
  }

  // Fetch comments by user (simple list, no nesting)
  if (userId) {
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          content: true,
          createdAt: true,
          post: {
            select: { id: true, title: true, slug: true },
          },
        },
      }),
      prisma.comment.count({ where: { userId } }),
    ]);

    return NextResponse.json({
      comments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  }

  // Recursive include helper for nested replies (up to 5 levels deep)
  const replyInclude = (depth: number): Record<string, unknown> => {
    const base = {
      user: { select: { id: true, username: true, avatar: true, role: true } },
      _count: { select: { likes: true, replies: true } },
    };
    if (depth <= 0) return base;
    return {
      ...base,
      replies: {
        orderBy: { createdAt: "asc" as const },
        include: replyInclude(depth - 1),
      },
    };
  };

  const comments = await prisma.comment.findMany({
    where: { postId: postId!, parentId: null },
    orderBy: { createdAt: "asc" },
    include: {
      user: { select: { id: true, username: true, avatar: true, role: true } },
      _count: { select: { likes: true, replies: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: replyInclude(3),
      },
    },
  });

  return NextResponse.json(comments);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  // Rate limit: 10 comments per minute
  const rl = rateLimit(getRateLimitKey("create-comment", session.user.id), {
    limit: 10,
    window: 60,
  });
  if (!rl.success) {
    return NextResponse.json(
      { error: "回复过于频繁，请稍后再试" },
      { status: 429 }
    );
  }

  const body = await req.json();
  const parsed = createCommentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "输入数据不合法", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { content, parentId } = parsed.data;

  // Get postId from query or body
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get("postId") || body.postId;

  if (!postId) {
    return NextResponse.json({ error: "缺少 postId" }, { status: 400 });
  }

  // Verify post exists
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    return NextResponse.json({ error: "帖子不存在" }, { status: 404 });
  }

  // If parentId is provided, verify parent comment exists
  if (parentId) {
    const parent = await prisma.comment.findUnique({
      where: { id: parentId },
    });
    if (!parent || parent.postId !== postId) {
      return NextResponse.json(
        { error: "父回复不存在" },
        { status: 400 }
      );
    }
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      userId: session.user.id,
      postId,
      parentId: parentId || null,
    },
    include: {
      user: { select: { id: true, username: true, avatar: true, role: true } },
      _count: { select: { likes: true } },
    },
  });

  // Create notification for post owner (if commenter is not the post owner)
  if (post.userId !== session.user.id) {
    await prisma.notification.create({
      data: {
        userId: post.userId,
        type: "REPLY",
        message: `${session.user.name || "有人"} 回复了你的帖子`,
        link: `/p/${post.slug}`,
        postId: post.id,
      },
    });
  }

  // If replying to a comment, notify the parent comment author
  if (parentId) {
    const parentComment = await prisma.comment.findUnique({
      where: { id: parentId },
      select: { userId: true },
    });
    if (
      parentComment &&
      parentComment.userId !== session.user.id &&
      parentComment.userId !== post.userId
    ) {
      await prisma.notification.create({
        data: {
          userId: parentComment.userId,
          type: "REPLY",
          message: `${session.user.name || "有人"} 回复了你的评论`,
          link: `/p/${post.slug}`,
          postId: post.id,
        },
      });
    }
  }

  return NextResponse.json(comment, { status: 201 });
}
