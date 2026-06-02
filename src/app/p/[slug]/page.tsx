import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PostDetailClient from "./PostDetailClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const postInclude = {
  user: {
    select: {
      id: true,
      username: true,
      avatar: true,
      bio: true,
      role: true,
      createdAt: true,
    },
  },
  category: { select: { id: true, name: true, slug: true } },
  tags: { include: { tag: true } },
  _count: { select: { comments: true, likes: true, favorites: true } },
} as const;

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;

  // Try by slug first, then by id (backwards compatible with old notification links like /p/cm123abc)
  let post = await prisma.post.findUnique({
    where: { slug },
    include: postInclude,
  });

  if (!post) {
    // Fallback: maybe it's a post ID from old notification links
    post = await prisma.post.findUnique({
      where: { id: slug },
      include: postInclude,
    });

    // If found by id, redirect to the canonical slug URL
    if (post) {
      redirect(`/p/${post.slug}`);
    }
  }

  if (!post) {
    notFound();
  }

  // Increment view count
  await prisma.post.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  });

  // Check current user session for like/favorite status
  const session = await auth();
  const currentUserId = session?.user?.id ?? undefined;

  let isLiked = false;
  let isFavorited = false;

  if (currentUserId) {
    const [like, favorite] = await Promise.all([
      prisma.like.findFirst({
        where: { userId: currentUserId, postId: post.id },
      }),
      prisma.favorite.findUnique({
        where: {
          userId_postId: { userId: currentUserId, postId: post.id },
        },
      }),
    ]);
    isLiked = !!like;
    isFavorited = !!favorite;
  }

  // Serialize Date objects for client component
  const serializedPost = JSON.parse(JSON.stringify(post));

  return (
    <PostDetailClient
      post={{ ...serializedPost, viewCount: serializedPost.viewCount + 1 }}
      isLiked={isLiked}
      isFavorited={isFavorited}
      currentUserId={currentUserId}
    />
  );
}
