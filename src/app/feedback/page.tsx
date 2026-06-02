"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";
import toast from "react-hot-toast";

export default function FeedbackPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    contact: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim() || !form.content.trim()) {
      toast.error("请填写标题和内容");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          contact: form.contact || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "提交失败");
      }

      setSubmitted(true);
      toast.success("感谢你的反馈！");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "提交失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <nav className="text-sm text-zinc-500 mb-6">
        <Link href="/" className="hover:text-blue-600 transition-colors">
          首页
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">反馈</span>
      </nav>

      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
        反馈与建议
      </h1>
      <p className="text-zinc-500 mb-8">
        欢迎提出任何建议、报告问题或分享你的想法
      </p>

      {submitted ? (
        <Card className="text-center py-12">
          <svg
            className="h-16 w-16 text-green-500 mx-auto mb-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
            感谢你的反馈！
          </h2>
          <p className="text-zinc-500 mb-4">
            我们已经收到你的反馈，会认真考虑每一条建议。
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSubmitted(false);
              setForm({ title: "", content: "", contact: "" });
            }}
          >
            继续提交
          </Button>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <div className="space-y-4">
              <Input
                label="标题"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="简要说一下你的建议或问题"
                required
              />
              <div>
                <label className="block text-sm font-medium mb-1.5 text-zinc-700 dark:text-zinc-300">
                  详细描述
                </label>
                <Textarea
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder="请详细描述你的建议、遇到的问题，或任何想说的话..."
                  rows={6}
                  required
                />
              </div>
              <Input
                label="联系方式（选填）"
                value={form.contact}
                onChange={(e) =>
                  setForm({ ...form, contact: e.target.value })
                }
                placeholder="邮箱或其他联系方式，方便我们回复"
              />
            </div>
          </Card>

          <div className="flex justify-end gap-3">
            <Link href="/">
              <Button type="button" variant="outline">
                取消
              </Button>
            </Link>
            <Button type="submit" loading={loading}>
              提交反馈
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
