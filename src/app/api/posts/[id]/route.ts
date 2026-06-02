import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updatePostSchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";
import { canModify } from "@/lib/permissions";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true,
          bio: true,
          role: true,
          createdAt: true,
        },
      },
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: true } },
      _count: { select: { comments: true, likes: true, favorites: true } },
    },
  });

  if (!post) {
    return NextResponse.json({ error: "帖子不存在" }, { status: 404 });
  }

  // Increment view count (only on GET, not from edit page)
  await prisma.post.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });

  return NextResponse.json({ ...post, viewCount: post.viewCount + 1 });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "帖子不存在" }, { status: 404 });
  }

  if (!canModify(session.user.role, post.userId, session.user.id)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updatePostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "输入数据不合法", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.title) {
    data.title = parsed.data.title;
    data.slug = generateSlug(parsed.data.title);
  }
  if (parsed.data.content) data.content = parsed.data.content;
  if (parsed.data.categoryId) {
    // Restrict announcements category changes to mods/admins
    const targetCategory = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
      select: { slug: true },
    });
    if (
      targetCategory?.slug === "announcements" &&
      session.user.role !== "ADMIN" &&
      session.user.role !== "MODERATOR"
    ) {
      return NextResponse.json(
        { error: "站务公告板块仅限版主和管理员" },
        { status: 403 }
      );
    }
    data.categoryId = parsed.data.categoryId;
  }
  if (parsed.data.pinned !== undefined) data.pinned = parsed.data.pinned;

  // Handle tags update
  if (parsed.data.tags) {
    // Remove existing tags
    await prisma.postTag.deleteMany({ where: { postId: id } });

    // Add new tags
    for (const tagName of parsed.data.tags) {
      const tagSlug = tagName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\w\-一-鿿]+/g, "");
      const tag = await prisma.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName, slug: tagSlug },
      });
      await prisma.postTag.create({
        data: { postId: id, tagId: tag.id },
      });
    }
  }

  const updated = await prisma.post.update({
    where: { id },
    data,
    include: {
      user: { select: { id: true, username: true, avatar: true } },
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: true } },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "帖子不存在" }, { status: 404 });
  }

  if (!canModify(session.user.role, post.userId, session.user.id)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  await prisma.post.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
