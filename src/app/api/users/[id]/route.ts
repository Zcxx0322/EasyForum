import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/permissions";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      avatar: true,
      bio: true,
      role: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "用户不存在" }, { status: 404 });
  }

  return NextResponse.json(user);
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

  // Only admin can update other users
  const isSelf = session.user.id === id;

  if (!isSelf && !isAdmin(session.user.role)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  const body = await req.json();

  // Admin can update role
  if (isAdmin(session.user.role) && body.role) {
    const updated = await prisma.user.update({
      where: { id },
      data: { role: body.role },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        role: true,
        createdAt: true,
        _count: { select: { posts: true, comments: true } },
      },
    });
    return NextResponse.json(updated);
  }

  // Regular user updating own profile
  const data: Record<string, unknown> = {};
  if (body.username) data.username = body.username;
  if (body.bio !== undefined) data.bio = body.bio;
  if (body.avatar) data.avatar = body.avatar;

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      username: true,
      email: true,
      avatar: true,
      bio: true,
      role: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  });

  return NextResponse.json(updated);
}
