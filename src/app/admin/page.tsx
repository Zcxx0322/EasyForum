"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({
    users: 0,
    posts: 0,
    comments: 0,
    categories: 0,
    feedback: 0,
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (
      status === "authenticated" &&
      session?.user?.role !== "ADMIN"
    ) {
      router.push("/");
    }
  }, [status, session, router]);

  useEffect(() => {
    async function load() {
      const [usersRes, postsRes, categoriesRes, feedbackRes] = await Promise.all([
        fetch("/api/users?limit=1").then((r) => r.json()).catch(() => ({ pagination: { total: 0 } })),
        fetch("/api/posts?limit=1").then((r) => r.json()).catch(() => ({ pagination: { total: 0 } })),
        fetch("/api/categories").then((r) => r.json()).catch(() => []),
        fetch("/api/feedback?limit=1&filter=pending").then((r) => r.json()).catch(() => ({ pagination: { total: 0 } })),
      ]);

      setStats({
        users: usersRes.pagination?.total || 0,
        posts: postsRes.pagination?.total || 0,
        comments: 0,
        categories: Array.isArray(categoriesRes) ? categoriesRes.length : 0,
        feedback: feedbackRes.pagination?.total || 0,
      });
    }
    if (session?.user?.role === "ADMIN") load();
  }, [session]);

  if (status === "loading") {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const cards = [
    {
      title: "用户管理",
      description: "查看和管理所有用户，修改用户角色",
      href: "/admin/users",
      stat: stats.users,
      statLabel: "用户",
      color: "blue",
    },
    {
      title: "帖子管理",
      description: "查看和管理所有帖子，删除违规内容",
      href: "/admin/posts",
      stat: stats.posts,
      statLabel: "帖子",
      color: "green",
    },
    {
      title: "板块管理",
      description: "创建、编辑和排序论坛板块",
      href: "/admin/categories",
      stat: stats.categories,
      statLabel: "板块",
      color: "purple",
    },
    {
      title: "反馈管理",
      description: "查看和处理用户反馈",
      href: "/admin/feedback",
      stat: stats.feedback ?? 0,
      statLabel: "反馈",
      color: "amber",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-2">管理后台</h1>
      <p className="text-zinc-500 mb-8">管理论坛的用户、内容和板块</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {cards.map((card) => (
          <Link key={card.href} href={card.href}>
            <Card hoverable className="h-full transition-all hover:border-blue-300 dark:hover:border-blue-700">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-lg">{card.title}</h3>
                <span className="text-3xl font-bold text-zinc-300 dark:text-zinc-600">
                  {card.stat}
                </span>
              </div>
              <p className="text-sm text-zinc-500">{card.description}</p>
              <div className="mt-3 text-sm text-blue-600">进入管理 →</div>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <h2 className="font-semibold mb-3">快速操作</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/categories"
            className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            新建板块
          </Link>
          <Link
            href="/"
            className="text-sm px-4 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            返回首页
          </Link>
        </div>
      </Card>
    </div>
  );
}
