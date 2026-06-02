import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateCommentSchema } from "@/lib/validations";
import { canModify } from "@/lib/permissions";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const comment = await prisma.comment.findUnique({ where: { id } });

  if (!comment) {
    return NextResponse.json({ error: "回复不存在" }, { status: 404 });
  }

  if (!canModify(session.user.role, comment.userId, session.user.id)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateCommentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "输入数据不合法", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const updated = await prisma.comment.update({
    where: { id },
    data: { content: parsed.data.content },
    include: {
      user: { select: { id: true, username: true, avatar: true, role: true } },
      _count: { select: { likes: true } },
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
  const comment = await prisma.comment.findUnique({ where: { id } });

  if (!comment) {
    return NextResponse.json({ error: "回复不存在" }, { status: 404 });
  }

  if (!canModify(session.user.role, comment.userId, session.user.id)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  await prisma.comment.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
