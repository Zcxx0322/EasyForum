import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/permissions";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

// GET: List feedback (admin only)
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ error: "没有权限" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
  const filter = searchParams.get("filter") || "all"; // all | pending | resolved

  const where: Record<string, unknown> = {};
  if (filter === "pending") where.resolved = false;
  if (filter === "resolved") where.resolved = true;

  const [feedback, total] = await Promise.all([
    prisma.feedback.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, username: true } },
      },
    }),
    prisma.feedback.count({ where }),
  ]);

  return NextResponse.json({
    feedback,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

// POST: Submit feedback (any user)
export async function POST(req: NextRequest) {
  const session = await auth();

  // Rate limit
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const rl = rateLimit(getRateLimitKey("feedback", ip), { limit: 3, window: 300 });
  if (!rl.success) {
    return NextResponse.json({ error: "提交过于频繁，请 5 分钟后再试" }, { status: 429 });
  }

  const body = await req.json();
  const { title, content, contact } = body;

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json({ error: "请填写标题和内容" }, { status: 400 });
  }

  const feedback = await prisma.feedback.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      contact: contact?.trim() || null,
      userId: session?.user?.id || null,
    },
  });

  return NextResponse.json(feedback, { status: 201 });
}
