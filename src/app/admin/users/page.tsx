"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface User {
  id: string;
  username: string;
  email: string;
  avatar: string | null;
  role: string;
  createdAt: string;
  _count: { posts: number; comments: number };
}

export default function AdminUsersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search) params.set("search", search);
      const res = await fetch(`/api/users?${params}`);
      if (!res.ok) throw new Error("加载失败");
      const data = await res.json();
      setUsers(data.users);
      setPagination(data.pagination);
    } catch {
      toast.error("加载用户列表失败");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (session?.user?.role === "ADMIN") fetchUsers();
  }, [session, fetchUsers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) throw new Error("修改失败");
      toast.success("角色已更新");
      fetchUsers(pagination.page);
    } catch {
      toast.error("修改角色失败");
    }
  };

  const roleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Badge variant="danger">管理员</Badge>;
      case "MODERATOR":
        return <Badge variant="warning">版主</Badge>;
      default:
        return <Badge variant="default">用户</Badge>;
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
          <h1 className="text-2xl font-bold">用户管理</h1>
          <p className="text-zinc-500 text-sm mt-1">
            共 {pagination.total} 个用户
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline" size="sm">
            ← 返回
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <Input
          placeholder="搜索用户名或邮箱..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Button type="submit" size="sm">
          搜索
        </Button>
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {users.map((user) => (
              <Card key={user.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-sm font-medium flex-shrink-0 overflow-hidden">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user.username[0].toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/u/${user.username}`}
                        className="font-medium hover:text-blue-600 transition-colors"
                      >
                        {user.username}
                      </Link>
                      {roleBadge(user.role)}
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      {user.email} · {formatDate(user.createdAt)} ·{" "}
                      {user._count.posts} 帖 · {user._count.comments} 回复
                    </div>
                  </div>
                </div>
                <select
                  value={user.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                  className="text-sm border border-zinc-300 dark:border-zinc-600 rounded-lg px-3 py-1.5 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="USER">普通用户</option>
                  <option value="MODERATOR">版主</option>
                  <option value="ADMIN">管理员</option>
                </select>
              </Card>
            ))}
          </div>

          {users.length === 0 && (
            <div className="text-center py-12 text-zinc-500">暂无用户</div>
          )}

          <div className="mt-6">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={fetchUsers}
            />
          </div>
        </>
      )}
    </div>
  );
}
