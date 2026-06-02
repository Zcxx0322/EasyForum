"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: "",
    bio: "",
    avatar: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/settings");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/auth/me")
        .then((r) => r.json())
        .then((data) => {
          if (data.user) {
            setForm({
              username: data.user.username || "",
              bio: data.user.bio || "",
              avatar: data.user.avatar || "",
            });
          }
        });
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.id) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/users/${session.user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "保存失败");
      }

      await update();
      toast.success("设置已保存");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败");
    } finally {
      setLoading(false);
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
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-8">个人设置</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <h2 className="text-lg font-semibold mb-4">基本资料</h2>
          <div className="space-y-4">
            <Input
              label="用户名"
              value={form.username}
              onChange={(e) =>
                setForm({ ...form, username: e.target.value })
              }
              placeholder="你的用户名"
            />
            <div>
              <label className="block text-sm font-medium mb-1.5 text-zinc-700 dark:text-zinc-300">
                简介
              </label>
              <Textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="介绍一下自己..."
                rows={3}
              />
              <p className="text-xs text-zinc-400 mt-1">
                {form.bio.length}/200
              </p>
            </div>
            <Input
              label="头像 URL"
              value={form.avatar}
              onChange={(e) =>
                setForm({ ...form, avatar: e.target.value })
              }
              placeholder="https://example.com/avatar.jpg"
            />
            {form.avatar && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-zinc-500">预览：</span>
                <img
                  src={form.avatar}
                  alt="头像预览"
                  className="w-12 h-12 rounded-full object-cover border-2 border-zinc-200 dark:border-zinc-700"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">账号信息</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-500">邮箱</span>
              <span>{session?.user?.email || "—"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-500">角色</span>
              <span>
                {session?.user?.role === "ADMIN"
                  ? "管理员"
                  : session?.user?.role === "MODERATOR"
                  ? "版主"
                  : "普通用户"}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-500">注册时间</span>
              <span>—</span>
            </div>
          </div>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            取消
          </Button>
          <Button type="submit" loading={loading}>
            保存设置
          </Button>
        </div>
      </form>
    </div>
  );
}
