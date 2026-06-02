import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { searchSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = searchSchema.safeParse({
    q: searchParams.get("q"),
    page: searchParams.get("page") || "1",
    sort: searchParams.get("sort") || "latest",
    tag: searchParams.get("tag") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "搜索参数不合法" },
      { status: 400 }
    );
  }

  const { q, page, sort, tag } = parsed.data;
  const limit = 20;

  const where: Record<string, unknown> = {
    OR: [
      { title: { contains: q, mode: "insensitive" } },
      { content: { contains: q, mode: "insensitive" } },
    ],
  };

  if (tag) {
    where.tags = {
      some: {
        tag: { slug: tag },
      },
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let orderBy: any = { createdAt: "desc" };
  switch (sort) {
    case "hot":
      orderBy = { viewCount: "desc" };
      break;
    case "most_replies":
      orderBy = { comments: { _count: "desc" } };
      break;
  }

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, username: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: true } },
        _count: { select: { comments: true, likes: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);

  return NextResponse.json({
    posts,
    query: q,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}
