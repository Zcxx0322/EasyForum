"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import toast from "react-hot-toast";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  _count: { posts: number };
}

export default function AdminCategoriesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (!res.ok) throw new Error("加载失败");
      const data = await res.json();
      setCategories(data);
    } catch {
      toast.error("加载板块列表失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.role === "ADMIN") fetchCategories();
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/categories/${editingId}`
        : "/api/categories";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "保存失败");
      }

      toast.success(editingId ? "板块已更新" : "板块已创建");
      setShowModal(false);
      resetForm();
      fetchCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description || "",
      sortOrder: cat.sortOrder,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确定要删除板块「${name}」吗？该板块下的帖子也会被删除。`))
      return;

    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("删除失败");
      toast.success("板块已删除");
      fetchCategories();
    } catch {
      toast.error("删除失败");
    }
  };

  const resetForm = () => {
    setForm({ name: "", description: "", sortOrder: 0 });
    setEditingId(null);
  };

  if (status === "loading" || loading) {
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
          <h1 className="text-2xl font-bold">板块管理</h1>
          <p className="text-zinc-500 text-sm mt-1">
            共 {categories.length} 个板块
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin">
            <Button variant="outline" size="sm">
              ← 返回
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            新建板块
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {categories.map((cat, index) => (
          <Card key={cat.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm text-zinc-400 w-6">{index + 1}</span>
              <div>
                <div className="font-medium">{cat.name}</div>
                <div className="text-xs text-zinc-400">
                  /c/{cat.slug} · {cat._count.posts} 帖 ·{" "}
                  {cat.description || "无描述"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEdit(cat)}
              >
                编辑
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDelete(cat.id, cat.name)}
              >
                删除
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-12 text-zinc-500">
          暂无板块，点击「新建板块」开始
        </div>
      )}

      <Modal
        open={showModal}
        onOpenChange={setShowModal}
        title={editingId ? "编辑板块" : "新建板块"}
        description="板块是帖子的分类容器"
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <Input
            label="板块名称"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="例如：技术交流"
            required
          />
          <div>
            <label className="block text-sm font-medium mb-1.5 text-zinc-700 dark:text-zinc-300">
              描述
            </label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="板块的简要描述..."
              rows={3}
            />
          </div>
          <Input
            label="排序 (数字越小越靠前)"
            type="number"
            value={String(form.sortOrder)}
            onChange={(e) =>
              setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })
            }
          />
          <div className="flex gap-2 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
            >
              取消
            </Button>
            <Button type="submit" loading={saving}>
              {editingId ? "保存" : "创建"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
