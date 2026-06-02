"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import toast from "react-hot-toast";
import { updatePostSchema } from "@/lib/validations";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Tag } from "@/components/ui/Tag";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface PostData {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: { id: string; name: string; slug: string };
  tags: { tag: { id: string; name: string; slug: string } }[];
}

interface FormErrors {
  title?: string;
  content?: string;
  categoryId?: string;
  tags?: string;
  general?: string;
}

export default function EditPostClient({ post }: { post: PostData }) {
  const router = useRouter();

  // ── Form state (pre-filled from post) ──
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [categoryId, setCategoryId] = useState(post.category.id);
  const [tags, setTags] = useState<string[]>(
    post.tags.map(({ tag }) => tag.name)
  );
  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  // ── Category fetching ──
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // ── Preview toggle ──
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch(() => toast.error("加载板块失败"))
      .finally(() => setCategoriesLoading(false));
  }, []);

  // ── Tag management ──
  const addTag = useCallback(() => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (tags.includes(trimmed)) {
      toast.error("标签已存在");
      return;
    }
    if (tags.length >= 5) {
      toast.error("最多 5 个标签");
      return;
    }
    if (trimmed.length > 30) {
      toast.error("标签最多 30 个字符");
      return;
    }
    setTags((prev) => [...prev, trimmed]);
    setTagInput("");
  }, [tagInput, tags]);

  const removeTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const handleTagKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        addTag();
      }
    },
    [addTag]
  );

  // ── Markdown toolbar ──
  const insertMarkdown = useCallback(
    (prefix: string, suffix: string = "") => {
      const textarea = document.getElementById(
        "edit-content"
      ) as HTMLTextAreaElement;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selected = content.substring(start, end);
      const newText =
        content.substring(0, start) +
        prefix +
        selected +
        suffix +
        content.substring(end);

      setContent(newText);

      setTimeout(() => {
        textarea.focus();
        if (selected) {
          textarea.setSelectionRange(
            start + prefix.length,
            start + prefix.length + selected.length
          );
        } else {
          const cursorPos = start + prefix.length;
          textarea.setSelectionRange(cursorPos, cursorPos);
        }
      }, 0);
    },
    [content]
  );

  // ── Submit ──
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setErrors({});

      // Validate
      const parsed = updatePostSchema.safeParse({
        title,
        content,
        categoryId,
        tags,
      });

      if (!parsed.success) {
        const fieldErrors: FormErrors = {};
        parsed.error.issues.forEach((err) => {
          const field = err.path[0] as keyof FormErrors;
          if (!fieldErrors[field]) {
            fieldErrors[field] = err.message;
          }
        });
        setErrors(fieldErrors);
        return;
      }

      setLoading(true);

      try {
        const res = await fetch(`/api/posts/${post.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "保存失败");
        }

        const updated = await res.json();
        toast.success("帖子已更新");
        router.push(`/p/${updated.slug}`);
      } catch (err) {
        setErrors({
          general: err instanceof Error ? err.message : "保存失败，请重试",
        });
      } finally {
        setLoading(false);
      }
    },
    [title, content, categoryId, tags, post.id, router]
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          href="/"
          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          首页
        </Link>
        <span className="text-zinc-300 dark:text-zinc-600">/</span>
        <Link
          href={`/c/${post.category.slug}`}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          {post.category.name}
        </Link>
        <span className="text-zinc-300 dark:text-zinc-600">/</span>
        <Link
          href={`/p/${post.slug}`}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          {post.title}
        </Link>
        <span className="text-zinc-300 dark:text-zinc-600">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">编辑</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          编辑帖子
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          修改你的帖子标题、内容或标签。支持 Markdown 格式。
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-5"
      >
        {/* General error */}
        {errors.general && (
          <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-3">
            <p className="text-sm text-red-600 dark:text-red-400">
              {errors.general}
            </p>
          </div>
        )}

        {/* Title */}
        <Input
          label="标题"
          id="edit-title"
          placeholder="请输入标题（2-200 个字符）"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          maxLength={200}
          required
        />

        {/* Category */}
        <div>
          <label
            htmlFor="edit-category"
            className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            板块
          </label>
          {categoriesLoading ? (
            <div className="h-10 flex items-center">
              <LoadingSpinner size="sm" />
            </div>
          ) : (
            <select
              id="edit-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={cn(
                "w-full rounded-lg border bg-white px-3 py-2 text-sm text-zinc-900 transition-colors dark:bg-zinc-900 dark:text-zinc-100",
                "focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none",
                "disabled:cursor-not-allowed disabled:opacity-50",
                errors.categoryId
                  ? "border-red-500 dark:border-red-500 focus:ring-red-500"
                  : "border-zinc-300 dark:border-zinc-600"
              )}
              required
            >
              <option value="">请选择板块</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          )}
          {errors.categoryId && (
            <p
              className="mt-1 text-sm text-red-500 dark:text-red-400"
              role="alert"
            >
              {errors.categoryId}
            </p>
          )}
        </div>

        {/* Tags */}
        <div>
          <label
            htmlFor="edit-tags"
            className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            标签{" "}
            <span className="text-zinc-400 dark:text-zinc-500 font-normal">
              (最多 5 个，按回车或逗号添加)
            </span>
          </label>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                id="edit-tags"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="输入标签后按回车添加"
                className={cn(
                  "flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 transition-colors dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500",
                  "focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
                )}
                disabled={tags.length >= 5}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addTag}
                disabled={!tagInput.trim() || tags.length >= 5}
              >
                添加
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <Tag
                    key={tag}
                    variant="blue"
                    removable
                    onRemove={() => removeTag(tag)}
                  >
                    {tag}
                  </Tag>
                ))}
              </div>
            )}
          </div>
          {errors.tags && (
            <p
              className="mt-1 text-sm text-red-500 dark:text-red-400"
              role="alert"
            >
              {errors.tags}
            </p>
          )}
        </div>

        {/* Content */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="edit-content"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              内容
            </label>
            <div className="flex items-center gap-1">
              {/* Markdown toolbar buttons */}
              <button
                type="button"
                onClick={() => insertMarkdown("**", "**")}
                className="inline-flex items-center justify-center w-7 h-7 rounded text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="加粗"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("*", "*")}
                className="inline-flex items-center justify-center w-7 h-7 rounded text-xs italic text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="斜体"
              >
                I
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("`", "`")}
                className="inline-flex items-center justify-center w-7 h-7 rounded text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="代码"
              >
                {"</>"}
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("[", "](url)")}
                className="inline-flex items-center justify-center w-7 h-7 rounded text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="链接"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("![alt]", "(url)")}
                className="inline-flex items-center justify-center w-7 h-7 rounded text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="图片"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                  />
                </svg>
              </button>
              <span className="text-zinc-300 dark:text-zinc-700 mx-0.5">|</span>
              {/* Preview toggle */}
              <button
                type="button"
                onClick={() => setPreviewMode((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium transition-colors",
                  previewMode
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                )}
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                {previewMode ? "编辑" : "预览"}
              </button>
            </div>
          </div>

          {previewMode ? (
            <div className="min-h-[300px] rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 p-4">
              {content.trim() ? (
                <div className="prose prose-zinc dark:prose-invert max-w-none">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw, rehypeHighlight]}
                  >
                    {content}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="text-sm text-zinc-400 dark:text-zinc-500 italic">
                  暂无内容...
                </p>
              )}
            </div>
          ) : (
            <Textarea
              id="edit-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="输入帖子内容... 支持 Markdown 语法"
              error={errors.content}
              rows={14}
              className="min-h-[300px] font-mono text-sm"
              maxLength={100000}
              required
            />
          )}
        </div>

        {/* Submit / Cancel */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            {content.length} / 100000
          </span>
          <div className="flex items-center gap-3">
            <Link href={`/p/${post.slug}`}>
              <Button type="button" variant="ghost">
                取消
              </Button>
            </Link>
            <Button type="submit" loading={loading} disabled={loading}>
              保存修改
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
