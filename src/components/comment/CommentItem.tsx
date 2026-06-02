"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import { canModify } from "@/lib/permissions";
import type { Role } from "@prisma/client";

// ── Types ────────────────────────────────────────────────────────────────────

export interface CommentData {
  id: string;
  content: string;
  userId: string;
  postId: string;
  parentId: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  user: {
    id: string;
    username: string;
    avatar: string | null;
    role: Role;
  };
  _count: {
    likes: number;
    replies: number;
  };
}

interface CommentItemProps {
  comment: CommentData;
  currentUserId?: string;
  isLiked?: boolean;
  depth?: number;
  onReply: (comment: CommentData) => void;
  onLike: (commentId: string) => void;
  onEdit: (comment: CommentData) => void;
  onDelete: (commentId: string) => void;
}

// ── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({ src, username }: { src: string | null; username: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt={username}
        className="h-8 w-8 rounded-full object-cover flex-shrink-0"
      />
    );
  }

  return (
    <span className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
      {username.charAt(0).toUpperCase()}
    </span>
  );
}

// ── RoleBadge ────────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: Role }) {
  if (role === "USER") return null;

  const config: Record<string, { label: string; className: string }> = {
    ADMIN: {
      label: "管理员",
      className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    },
    MODERATOR: {
      label: "版主",
      className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    },
  };

  const c = config[role];
  if (!c) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1 py-0 text-[10px] font-semibold",
        c.className
      )}
    >
      {c.label}
    </span>
  );
}

// ── CommentItem ──────────────────────────────────────────────────────────────

export function CommentItem({
  comment,
  currentUserId,
  isLiked = false,
  depth = 0,
  onReply,
  onLike,
  onEdit,
  onDelete,
}: CommentItemProps) {
  const [liked, setLiked] = useState(isLiked);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Sync when parent re-renders with updated liked state
  useEffect(() => {
    setLiked(isLiked);
  }, [isLiked]);

  const canEditDelete = currentUserId
    ? canModify(comment.user.role, comment.userId, currentUserId)
    : false;

  const maxDepth = 4;
  const effectiveDepth = Math.min(depth, maxDepth);

  const handleLike = useCallback(() => {
    setLiked((prev) => !prev);
    onLike(comment.id);
  }, [comment.id, onLike]);

  const handleDelete = useCallback(() => {
    setShowDeleteConfirm(false);
    onDelete(comment.id);
  }, [comment.id, onDelete]);

  return (
    <div
      className={cn(
        "group/comment",
        depth > 0 && "ml-6 sm:ml-8 border-l-2 border-zinc-100 dark:border-zinc-800 pl-4 sm:pl-5"
      )}
      style={
        depth > 0 && depth <= maxDepth
          ? { marginLeft: `${effectiveDepth * 1.5}rem` }
          : undefined
      }
    >
      <div className="py-3">
        {/* ── Header ── */}
        <div className="flex items-center gap-2 mb-2">
          <Link href={`/u/${comment.user.username}`}>
            <Avatar
              src={comment.user.avatar}
              username={comment.user.username}
            />
          </Link>

          <div className="flex items-center gap-1.5 min-w-0">
            <Link
              href={`/u/${comment.user.username}`}
              className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate"
            >
              {comment.user.username}
            </Link>
            <RoleBadge role={comment.user.role} />
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {formatDate(comment.createdAt)}
            </span>
            {comment.updatedAt !== comment.createdAt && (
              <span className="text-xs text-zinc-400 dark:text-zinc-500 hidden sm:inline">
                (已编辑)
              </span>
            )}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="prose prose-sm prose-neutral dark:prose-invert max-w-none mb-2 prose-p:text-zinc-800 dark:prose-p:text-zinc-300 prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:bg-zinc-100 dark:prose-code:bg-zinc-800 prose-code:px-1 prose-code:rounded prose-code:text-xs">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, rehypeHighlight]}
          >
            {comment.content}
          </ReactMarkdown>
        </div>

        {/* ── Actions ── */}
        <div className="flex items-center gap-1 flex-wrap">
          {/* Like */}
          <button
            onClick={handleLike}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
              "hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95",
              liked
                ? "text-rose-600 dark:text-rose-400"
                : "text-zinc-400 dark:text-zinc-500"
            )}
          >
            <svg
              className="h-3.5 w-3.5"
              fill={liked ? "currentColor" : "none"}
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
            {comment._count.likes > 0 && (
              <span className="tabular-nums">{formatNumber(comment._count.likes)}</span>
            )}
          </button>

          {/* Reply */}
          <button
            onClick={() => onReply(comment)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-400 dark:text-zinc-500 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95"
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
                d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
              />
            </svg>
            <span>回复</span>
          </button>

          {/* Edit */}
          {canEditDelete && (
            <button
              onClick={() => onEdit(comment)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-400 dark:text-zinc-500 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95"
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
                  d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
                />
              </svg>
              <span className="hidden sm:inline">编辑</span>
            </button>
          )}

          {/* Delete */}
          {canEditDelete && (
            <>
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-400 dark:text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30 active:scale-95"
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
                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                    />
                  </svg>
                  <span className="hidden sm:inline">删除</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <button
                    onClick={handleDelete}
                    className="rounded px-2 py-1 text-xs font-medium text-white bg-red-500 hover:bg-red-600 transition-colors active:scale-95"
                  >
                    确认
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="rounded px-2 py-1 text-xs font-medium text-zinc-400 dark:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    取消
                  </button>
                </span>
              )}
            </>
          )}

          {/* Reply count badge */}
          {comment._count.replies > 0 && (
            <span className="inline-flex items-center gap-0.5 text-xs text-zinc-400 dark:text-zinc-500 ml-1">
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z"
                />
              </svg>
              {formatNumber(comment._count.replies)} 条回复
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
