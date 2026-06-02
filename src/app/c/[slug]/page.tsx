import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CategoryPageClient from "./CategoryPageClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: { _count: { select: { posts: true } } },
  });

  if (!category) {
    // Try by ID as fallback
    const byId = await prisma.category.findUnique({
      where: { id: slug },
      include: { _count: { select: { posts: true } } },
    });
    if (!byId) notFound();
    return (
      <CategoryPageClient
        category={JSON.parse(JSON.stringify(byId))}
        initialPosts={[]}
      />
    );
  }

  // Fetch initial posts
  const posts = await prisma.post.findMany({
    where: { categoryId: category.id },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    take: 20,
    include: {
      user: { select: { id: true, username: true, avatar: true } },
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: true } },
      _count: { select: { comments: true, likes: true } },
    },
  });

  const total = await prisma.post.count({ where: { categoryId: category.id } });

  return (
    <CategoryPageClient
      category={JSON.parse(JSON.stringify(category))}
      initialPosts={JSON.parse(JSON.stringify(posts))}
      initialTotal={total}
    />
  );
}
