import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import UserProfileClient from "./UserProfileClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ username: string }>;
}

export default async function UserProfilePage({ params }: PageProps) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },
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
    notFound();
  }

  // Fetch user's recent posts for the initial tab data
  const posts = await prisma.post.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      user: { select: { id: true, username: true, avatar: true } },
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: true } },
      _count: { select: { comments: true, likes: true } },
    },
  });

  // Serialize for client component
  const serializedUser = JSON.parse(JSON.stringify(user));
  const serializedPosts = JSON.parse(JSON.stringify(posts));

  return <UserProfileClient user={serializedUser} initialPosts={serializedPosts} />;
}
