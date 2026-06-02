import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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

  const feedback = await prisma.feedback.update({
    where: { id },
    data: { resolved: body.resolved ?? true },
  });

  return NextResponse.json(feedback);
}
