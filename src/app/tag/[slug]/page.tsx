import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TagPageClient from "./TagPageClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function TagPage({ params }: PageProps) {
  const { slug } = await params;

  const tag = await prisma.tag.findUnique({
    where: { slug },
    include: { _count: { select: { posts: true } } },
  });

  if (!tag) {
    // Try by id as fallback
    const byId = await prisma.tag.findUnique({
      where: { id: slug },
      include: { _count: { select: { posts: true } } },
    });
    if (!byId) notFound();
    return (
      <TagPageClient
        tag={JSON.parse(JSON.stringify(byId))}
        initialPosts={[]}
        initialTotal={0}
      />
    );
  }

  const posts = await prisma.post.findMany({
    where: {
      tags: { some: { tagId: tag.id } },
    },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    take: 20,
    include: {
      user: { select: { id: true, username: true, avatar: true } },
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: true } },
      _count: { select: { comments: true, likes: true } },
    },
  });

  const total = await prisma.post.count({
    where: { tags: { some: { tagId: tag.id } } },
  });

  return (
    <TagPageClient
      tag={JSON.parse(JSON.stringify(tag))}
      initialPosts={JSON.parse(JSON.stringify(posts))}
      initialTotal={total}
    />
  );
}
