"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { CommentList, type NestedComment } from "@/components/comment/CommentList";
import type { CommentData } from "@/components/comment/CommentItem";
import { PostDetail } from "@/components/post/PostDetail";
import type { PostDetailData } from "@/components/post/PostDetail";

// ── Types ────────────────────────────────────────────────────────────────────

interface PostDetailClientProps {
  post: PostDetailData & { viewCount: number };
  isLiked: boolean;
  isFavorited: boolean;
  currentUserId?: string;
}

// ── Inline Comment Form ──────────────────────────────────────────────────────

function CommentForm({
  postId,
  parentComment,
  onSubmitted,
  onCancel,
}: {
  postId: string;
  parentComment?: CommentData | null;
  onSubmitted: () => void;
  onCancel?: () => void;
}) {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isLoggedIn = !!session?.user?.id;
  const replyingTo = parentComment?.user.username;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = content.trim();
      if (!trimmed) {
        setError("回复内容不能为空");
        return;
      }
      if (trimmed.length > 10000) {
        setError("回复内容最多 10000 个字符");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/comments?postId=${postId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: trimmed,
            parentId: parentComment?.id || null,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "回复失败");
        }

        setContent("");
        onSubmitted();
        toast.success("回复成功");
      } catch (err) {
        setError(err instanceof Error ? err.message : "回复失败，请重试");
      } finally {
        setLoading(false);
      }
    },
    [content, postId, parentComment, onSubmitted]
  );

  if (!isLoggedIn) {
    return (
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-6 text-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-3">
          请登录后回复
        </p>
        <Link href="/login">
          <Button variant="primary" size="sm">
            去登录
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {replyingTo && (
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <span>回复 @{replyingTo}</span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              取消回复
            </button>
          )}
        </div>
      )}

      <textarea
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          setError("");
        }}
        placeholder={replyingTo ? `回复 @${replyingTo}...` : "写下你的回复... 支持 Markdown 格式"}
        rows={3}
        className={cn(
          "w-full rounded-lg border bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 transition-colors dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 resize-y min-h-[80px]",
          "focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none",
          error
            ? "border-red-500 dark:border-red-500 focus:ring-red-500"
            : "border-zinc-300 dark:border-zinc-600"
        )}
        disabled={loading}
      />

      {error && (
        <p className="text-sm text-red-500 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-400 dark:text-zinc-500">
          支持 Markdown 语法
        </span>
        <Button type="submit" loading={loading} disabled={!content.trim()} size="sm">
          发表回复
        </Button>
      </div>
    </form>
  );
}

// ── Edit Comment Form ────────────────────────────────────────────────────────

function EditCommentForm({
  comment,
  onSaved,
  onCancel,
}: {
  comment: CommentData;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [content, setContent] = useState(comment.content);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = useCallback(async () => {
    const trimmed = content.trim();
    if (!trimmed) {
      setError("回复内容不能为空");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/comments/${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "编辑失败");
      }

      toast.success("编辑成功");
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "编辑失败");
    } finally {
      setLoading(false);
    }
  }, [content, comment.id, onSaved]);

  return (
    <div className="ml-10 space-y-2 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
      <textarea
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          setError("");
        }}
        rows={3}
        className={cn(
          "w-full rounded-lg border bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 transition-colors dark:bg-zinc-900 dark:text-zinc-100 resize-y min-h-[80px]",
          "focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none",
          error
            ? "border-red-500 dark:border-red-500 focus:ring-red-500"
            : "border-zinc-300 dark:border-zinc-600"
        )}
        disabled={loading}
      />
      {error && (
        <p className="text-sm text-red-500 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button onClick={handleSave} loading={loading} size="sm">
          保存
        </Button>
        <Button variant="ghost" onClick={onCancel} size="sm">
          取消
        </Button>
      </div>
    </div>
  );
}

// ── PostDetailClient ─────────────────────────────────────────────────────────

export default function PostDetailClient({
  post,
  isLiked: initialLiked,
  isFavorited: initialFavorited,
  currentUserId,
}: PostDetailClientProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const sessionUserId = session?.user?.id ?? currentUserId;

  // ── Comments state ──
  const [comments, setComments] = useState<NestedComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");
  const [likedCommentIds, setLikedCommentIds] = useState<Set<string>>(new Set());

  // ── Reply / edit state ──
  const [replyingTo, setReplyingTo] = useState<CommentData | null>(null);
  const [editingComment, setEditingComment] = useState<CommentData | null>(null);

  // ── Fetch comments ──
  const fetchComments = useCallback(async () => {
    setCommentsLoading(true);
    setCommentsError("");
    try {
      const res = await fetch(`/api/comments?postId=${post.id}`);
      if (!res.ok) throw new Error("加载回复失败");
      const data = await res.json();
      setComments(data);
    } catch (err) {
      setCommentsError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setCommentsLoading(false);
    }
  }, [post.id]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // ── Refresh comments (after CRUD) ──
  const handleCommentsRefresh = useCallback(() => {
    fetchComments();
    setReplyingTo(null);
    setEditingComment(null);
  }, [fetchComments]);

  // ── Like handler ──
  const handleLike = useCallback(async () => {
    if (!sessionUserId) {
      toast.error("请先登录");
      return;
    }
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      if (!res.ok) throw new Error();
    } catch {
      toast.error("操作失败，请重试");
    }
  }, [post.id, sessionUserId]);

  // ── Favorite handler ──
  const handleFavorite = useCallback(async () => {
    if (!sessionUserId) {
      toast.error("请先登录");
      return;
    }
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      if (!res.ok) throw new Error();
    } catch {
      toast.error("操作失败，请重试");
    }
  }, [post.id, sessionUserId]);

  // ── Delete handler ──
  const handleDelete = useCallback(async () => {
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "删除失败");
      }
      toast.success("帖子已删除");
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "删除失败，请重试");
    }
  }, [post.id, router]);

  // ── Comment like handler ──
  const handleCommentLike = useCallback(
    async (commentId: string) => {
      if (!sessionUserId) {
        toast.error("请先登录");
        return;
      }
      // Optimistic local update
      setLikedCommentIds((prev) => {
        const next = new Set(prev);
        if (next.has(commentId)) {
          next.delete(commentId);
        } else {
          next.add(commentId);
        }
        return next;
      });
      try {
        await fetch("/api/likes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ commentId }),
        });
        // Refresh to get updated counts
        fetchComments();
      } catch {
        // Revert on error
        setLikedCommentIds((prev) => {
          const next = new Set(prev);
          if (next.has(commentId)) {
            next.delete(commentId);
          } else {
            next.add(commentId);
          }
          return next;
        });
        toast.error("操作失败");
      }
    },
    [sessionUserId, fetchComments]
  );

  // ── Comment delete handler ──
  const handleCommentDelete = useCallback(
    async (commentId: string) => {
      try {
        const res = await fetch(`/api/comments/${commentId}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "删除失败");
        }
        toast.success("回复已删除");
        fetchComments();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "删除失败");
      }
    },
    [fetchComments]
  );

  // ── Comment reply handler (set replyingTo) ──
  const handleCommentReply = useCallback((comment: CommentData) => {
    setReplyingTo(comment);
    setEditingComment(null);
  }, []);

  // ── Comment edit handler ──
  const handleCommentEdit = useCallback((comment: CommentData) => {
    setEditingComment(comment);
    setReplyingTo(null);
  }, []);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400 flex-wrap">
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
        <span className="text-zinc-700 dark:text-zinc-300 truncate max-w-[200px]">
          {post.title}
        </span>
      </nav>

      {/* Post detail (using the existing component) */}
      <PostDetail
        post={post}
        isLiked={initialLiked}
        isFavorited={initialFavorited}
        currentUserId={sessionUserId}
        onLike={handleLike}
        onFavorite={handleFavorite}
        onDelete={handleDelete}
      />

      {/* Reply section */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
          {post._count.comments} 条回复
        </h2>

        {/* Comments list */}
        {commentsLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : commentsError ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-red-500 dark:text-red-400 mb-3">
              {commentsError}
            </p>
            <Button variant="outline" size="sm" onClick={fetchComments}>
              重试
            </Button>
          </div>
        ) : (
          <CommentList
            comments={comments}
            currentUserId={sessionUserId}
            postId={post.id}
            likedCommentIds={Array.from(likedCommentIds)}
            onReply={handleCommentReply}
            onLike={handleCommentLike}
            onEdit={handleCommentEdit}
            onDelete={handleCommentDelete}
          />
        )}

        {/* Edit comment form */}
        {editingComment && (
          <div className="mt-4">
            <EditCommentForm
              comment={editingComment}
              onSaved={handleCommentsRefresh}
              onCancel={() => setEditingComment(null)}
            />
          </div>
        )}

        {/* Reply form */}
        <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-zinc-800">
          {replyingTo ? (
            <CommentForm
              postId={post.id}
              parentComment={replyingTo}
              onSubmitted={handleCommentsRefresh}
              onCancel={() => setReplyingTo(null)}
            />
          ) : (
            <CommentForm
              postId={post.id}
              onSubmitted={handleCommentsRefresh}
            />
          )}
        </div>
      </section>
    </div>
  );
}
