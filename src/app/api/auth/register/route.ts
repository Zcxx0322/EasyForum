import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // Rate limit: 3 registrations per minute per IP
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const rl = rateLimit(getRateLimitKey("register", ip), {
    limit: 3,
    window: 60,
  });
  if (!rl.success) {
    return NextResponse.json(
      { error: "注册过于频繁，请稍后再试" },
      { status: 429 }
    );
  }

  const body = await req.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "输入数据不合法", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { username, email, password } = parsed.data;

  // Check uniqueness
  const [existingUser, existingEmail] = await Promise.all([
    prisma.user.findUnique({ where: { username } }),
    prisma.user.findUnique({ where: { email } }),
  ]);

  if (existingUser) {
    return NextResponse.json({ error: "用户名已被使用" }, { status: 409 });
  }
  if (existingEmail) {
    return NextResponse.json({ error: "邮箱已被注册" }, { status: 409 });
  }

  const passwordHash = await hash(password, 12);

  const user = await prisma.user.create({
    data: { username, email, passwordHash },
    select: {
      id: true,
      username: true,
      email: true,
      avatar: true,
      role: true,
      createdAt: true,
    },
  });

  return NextResponse.json(user, { status: 201 });
}
