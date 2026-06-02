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

interface Feedback {
  id: string;
  title: string;
  content: string;
  contact: string | null;
  resolved: boolean;
  createdAt: string;
  user: { id: string; username: string } | null;
}

export default function AdminFeedbackPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [filter, setFilter] = useState<"all" | "pending" | "resolved">(
    "pending"
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  const fetchFeedback = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/feedback?page=${page}&limit=20&filter=${filter}`
        );
        if (!res.ok) throw new Error("加载失败");
        const data = await res.json();
        setFeedback(data.feedback);
        setPagination(data.pagination);
      } catch {
        toast.error("加载反馈列表失败");
      } finally {
        setLoading(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    if (session?.user?.role === "ADMIN") fetchFeedback();
  }, [session, fetchFeedback]);

  const handleToggleResolved = async (id: string, resolved: boolean) => {
    try {
      const res = await fetch(`/api/feedback/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolved: !resolved }),
      });
      if (!res.ok) throw new Error("操作失败");
      toast.success(resolved ? "已标记为未处理" : "已标记为已处理");
      fetchFeedback(pagination.page);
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

  const pendingCount = filter === "pending" ? pagination.total : null;

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">反馈管理</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {pendingCount != null && pendingCount > 0
              ? `${pendingCount} 条待处理反馈`
              : `共 ${pagination.total} 条反馈`}
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline" size="sm">
            ← 返回
          </Button>
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(["pending", "resolved", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => {
              setFilter(f);
              fetchFeedback(1);
            }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            {f === "pending" ? "待处理" : f === "resolved" ? "已处理" : "全部"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {feedback.map((fb) => (
              <Card
                key={fb.id}
                className={fb.resolved ? "opacity-60" : ""}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                        {fb.title}
                      </h3>
                      {fb.resolved ? (
                        <Badge variant="success">已处理</Badge>
                      ) : (
                        <Badge variant="warning">待处理</Badge>
                      )}
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap line-clamp-2">
                      {fb.content}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-zinc-400">
                      <span>
                        {fb.user ? `来自: ${fb.user.username}` : "匿名用户"}
                      </span>
                      {fb.contact && <span>联系方式: {fb.contact}</span>}
                      <span>{formatDate(fb.createdAt)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      handleToggleResolved(fb.id, fb.resolved)
                    }
                    className={`shrink-0 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      fb.resolved
                        ? "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                        : "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50"
                    }`}
                  >
                    {fb.resolved ? "标记未处理" : "标记已处理"}
                  </button>
                </div>
              </Card>
            ))}
          </div>

          {feedback.length === 0 && (
            <div className="text-center py-12 text-zinc-500">
              {filter === "pending"
                ? "暂无待处理的反馈 🎉"
                : "暂无反馈"}
            </div>
          )}

          <div className="mt-6">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={fetchFeedback}
            />
          </div>
        </>
      )}
    </div>
  );
}
