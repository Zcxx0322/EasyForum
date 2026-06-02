import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPostSchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
  const sort = searchParams.get("sort") || "latest";
  const categoryId = searchParams.get("categoryId");
  const tag = searchParams.get("tag");
  const userId = searchParams.get("userId");

  const where: Record<string, unknown> = {};
  if (categoryId) where.categoryId = categoryId;
  if (userId) where.userId = userId;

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
      orderBy: [{ pinned: "desc" }, orderBy],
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
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  // Rate limit: 5 posts per minute
  const rl = rateLimit(getRateLimitKey("create-post", session.user.id), {
    limit: 5,
    window: 60,
  });
  if (!rl.success) {
    return NextResponse.json(
      { error: "发帖过于频繁，请稍后再试" },
      { status: 429 }
    );
  }

  const body = await req.json();
  const parsed = createPostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "输入数据不合法", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { title, content, categoryId, tags } = parsed.data;

  // Verify category exists
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  if (!category) {
    return NextResponse.json({ error: "板块不存在" }, { status: 400 });
  }

  // Restrict "站务公告" category to moderators and admins
  if (
    category.slug === "announcements" &&
    session.user.role !== "ADMIN" &&
    session.user.role !== "MODERATOR"
  ) {
    return NextResponse.json(
      { error: "站务公告板块仅限版主和管理员发帖" },
      { status: 403 }
    );
  }

  // Retry up to 3 times on slug collision (extremely rare with crypto.randomUUID)
  let post;
  let attempts = 0;
  while (attempts < 3) {
    const slug = generateSlug(title);
    try {
      post = await prisma.post.create({
        data: {
          title,
          slug,
          content,
          userId: session.user.id,
          categoryId,
          tags: {
            create: await Promise.all(
              tags.map(async (tagName) => {
                const tagSlug = tagName
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/[^\w\-一-鿿]+/g, "");
                const tag = await prisma.tag.upsert({
                  where: { name: tagName },
                  update: {},
                  create: { name: tagName, slug: tagSlug },
                });
                return { tagId: tag.id };
              })
            ),
          },
        },
        include: {
          user: { select: { id: true, username: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true } },
          tags: { include: { tag: true } },
        },
      });
      break; // success
    } catch (err: unknown) {
      // P2002 = unique constraint violation
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code: string }).code === "P2002"
      ) {
        attempts++;
        if (attempts >= 3) {
          return NextResponse.json(
            { error: "发布失败，请重试" },
            { status: 500 }
          );
        }
        continue;
      }
      throw err;
    }
  }

  return NextResponse.json(post, { status: 201 });
}
