"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface Post {
  id: string;
  title: string;
  slug: string;
  pinned: boolean;
  createdAt: string;
  viewCount: number;
  user: { id: string; username: string; avatar: string | null };
  category: { id: string; name: string; slug: string };
  _count: { comments: number; likes: number };
}

export default function AdminPostsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  const fetchPosts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/posts?page=${page}&limit=20&sort=latest`
      );
      if (!res.ok) throw new Error("加载失败");
      const data = await res.json();
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch {
      toast.error("加载帖子列表失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user?.role === "ADMIN") fetchPosts();
  }, [session, fetchPosts]);

  const handleDelete = async (postId: string, title: string) => {
    if (!confirm(`确定要删除帖子「${title}」吗？此操作不可撤销。`)) return;

    try {
      const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("删除失败");
      toast.success("帖子已删除");
      fetchPosts(pagination.page);
    } catch {
      toast.error("删除失败");
    }
  };

  const handleTogglePin = async (postId: string, pinned: boolean) => {
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !pinned }),
      });
      if (!res.ok) throw new Error("操作失败");
      toast.success(pinned ? "已取消置顶" : "已置顶");
      fetchPosts(pagination.page);
    } catch {
      toast.error("操作失败");
    }
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">帖子管理</h1>
          <p className="text-zinc-500 text-sm mt-1">
            共 {pagination.total} 个帖子
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline" size="sm">
            ← 返回
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {posts.map((post) => (
              <Card key={post.id} className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {post.pinned && (
                      <Badge variant="danger">置顶</Badge>
                    )}
                    <Link
                      href={`/p/${post.slug}`}
                      className="font-medium hover:text-blue-600 truncate transition-colors"
                    >
                      {post.title}
                    </Link>
                  </div>
                  <div className="text-xs text-zinc-400 mt-1 flex gap-3">
                    <span>作者: {post.user.username}</span>
                    <span>板块: {post.category.name}</span>
                    <span>{formatDate(post.createdAt)}</span>
                    <span>{post.viewCount} 浏览</span>
                    <span>{post._count.comments} 回复</span>
                    <span>{post._count.likes} 赞</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTogglePin(post.id, post.pinned)}
                  >
                    {post.pinned ? "取消置顶" : "置顶"}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(post.id, post.title)}
                  >
                    删除
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {posts.length === 0 && (
            <div className="text-center py-12 text-zinc-500">暂无帖子</div>
          )}

          <div className="mt-6">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={fetchPosts}
            />
          </div>
        </>
      )}
    </div>
  );
}
