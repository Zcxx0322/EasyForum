import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canModify } from "@/lib/permissions";
import EditPostClient from "./EditPostClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditPostPage({ params }: PageProps) {
  const { slug } = await params;

  // Require authentication
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true,
          role: true,
        },
      },
      category: { select: { id: true, name: true, slug: true } },
      tags: { include: { tag: true } },
    },
  });

  if (!post) {
    notFound();
  }

  // Check permissions
  if (!canModify(post.user.role, post.userId, session.user.id)) {
    redirect(`/p/${slug}`);
  }

  // Serialize for client
  const serializedPost = JSON.parse(JSON.stringify(post));

  return <EditPostClient post={serializedPost} />;
}
