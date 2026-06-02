import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateCategorySchema } from "@/lib/validations";
import { isAdmin } from "@/lib/permissions";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = updateCategorySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "输入数据不合法", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.name) {
    data.name = parsed.data.name;
    data.slug = parsed.data.name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w\-一-鿿]+/g, "");
  }
  if (parsed.data.description !== undefined) data.description = parsed.data.description;
  if (parsed.data.sortOrder !== undefined) data.sortOrder = parsed.data.sortOrder;

  const category = await prisma.category.update({
    where: { id },
    data,
  });

  return NextResponse.json(category);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  const { id } = await params;

  await prisma.category.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
