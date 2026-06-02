"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import toast from "react-hot-toast";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import { canModify } from "@/lib/permissions";
import type { Role } from "@prisma/client";

// ── Types ────────────────────────────────────────────────────────────────────

export interface PostDetailData {
  id: string;
  title: string;
  slug: string;
  content: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  viewCount: number;
  pinned: boolean;
  userId: string;
  user: {
    id: string;
    username: string;
    avatar: string | null;
    role: Role;
  };
  category: {
    name: string;
    slug: string;
  };
  tags: {
    tag: {
      id: string;
      name: string;
      slug: string;
    };
  }[];
  _count: {
    comments: number;
    likes: number;
    favorites: number;
  };
}

interface PostDetailProps {
  post: PostDetailData;
  isLiked: boolean;
  isFavorited: boolean;
  currentUserId?: string;
  onLike: () => void;
  onFavorite: () => void;
  onDelete: () => void;
  className?: string;
}

// ── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({
  src,
  username,
  size = "md",
}: {
  src: string | null;
  username: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass =
    size === "lg"
      ? "h-12 w-12 text-base"
      : size === "sm"
        ? "h-8 w-8 text-xs"
        : "h-10 w-10 text-sm";

  if (src) {
    return (
      <img
        src={src}
        alt={username}
        className={cn(sizeClass, "rounded-full object-cover flex-shrink-0")}
      />
    );
  }

  return (
    <span
      className={cn(
        sizeClass,
        "rounded-full flex items-center justify-center flex-shrink-0 font-medium",
        "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
      )}
    >
      {username.charAt(0).toUpperCase()}
    </span>
  );
}

// ── Role badge ───────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: Role }) {
  if (role === "USER") return null;

  const config: Record<string, { label: string; className: string }> = {
    ADMIN: {
      label: "管理员",
      className:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    },
    MODERATOR: {
      label: "版主",
      className:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    },
  };

  const c = config[role];
  if (!c) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        c.className
      )}
    >
      {c.label}
    </span>
  );
}


// ── PostDetail ───────────────────────────────────────────────────────────────

export function PostDetail({
  post,
  isLiked,
  isFavorited,
  currentUserId,
  onLike,
  onFavorite,
  onDelete,
  className,
}: PostDetailProps) {
  const [liked, setLiked] = useState(isLiked);
  const [favorited, setFavorited] = useState(isFavorited);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isOwner = currentUserId === post.userId;
  const canEditDelete = currentUserId
    ? canModify(
        post.user.role,
        post.userId,
        currentUserId
      )
    : false;

  const handleLike = useCallback(() => {
    setLiked((prev) => !prev);
    onLike();
  }, [onLike]);

  const handleFavorite = useCallback(() => {
    setFavorited((prev) => !prev);
    onFavorite();
  }, [onFavorite]);

  const handleShare = useCallback(() => {
    const url = `${window.location.origin}/p/${post.slug}`;

    // Fallback for non-HTTPS environments where clipboard API is unavailable
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(
        () => toast.success("链接已复制到剪贴板"),
        () => toast.error("复制失败，请手动复制")
      );
    } else {
      // Legacy fallback
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        toast.success("链接已复制到剪贴板");
      } catch {
        toast.error("复制失败，请手动复制");
      }
      document.body.removeChild(textarea);
    }
  }, [post.slug]);

  const handleDelete = useCallback(() => {
    setShowDeleteConfirm(false);
    onDelete();
  }, [onDelete]);

  return (
    <article
      className={cn(
        "rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60",
        className
      )}
    >
      {/* ── Header ── */}
      <div className="px-5 sm:px-8 pt-6 sm:pt-8 pb-4 border-b border-zinc-100 dark:border-zinc-800">
        {/* Category */}
        <Link
          href={`/c/${post.category.slug}`}
          className="inline-flex items-center rounded-md bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors mb-3"
        >
          {post.category.name}
        </Link>

        {/* Title */}
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-zinc-900 dark:text-zinc-100 leading-tight mb-4">
          {post.pinned && (
            <span className="inline-flex items-center gap-0.5 align-middle mr-2 rounded bg-rose-500 px-2 py-0.5 text-[11px] font-semibold text-white">
              <svg
                className="h-3 w-3"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              置顶
            </span>
          )}
          {post.title}
        </h1>

        {/* Author row */}
        <div className="flex items-center gap-3 flex-wrap">
          <Link href={`/u/${post.user.username}`} className="flex items-center gap-2.5">
            <Avatar
              src={post.user.avatar}
              username={post.user.username}
              size="md"
            />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                {post.user.username}
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                {formatDate(post.createdAt)}
              </span>
            </div>
          </Link>

          <RoleBadge role={post.user.role} />

          <span className="text-zinc-300 dark:text-zinc-700">|</span>

          <span className="inline-flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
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
            {formatNumber(post.viewCount)} 次浏览
          </span>

          {post.updatedAt !== post.createdAt && (
            <>
              <span className="text-zinc-300 dark:text-zinc-700">|</span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                编辑于 {formatDate(post.updatedAt)}
              </span>
            </>
          )}
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mt-4">
            {post.tags.map(({ tag }) => (
              <Link
                key={tag.id}
                href={`/tag/${tag.slug}`}
                className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
              >
                # {tag.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div className="px-5 sm:px-8 py-6">
        <div className="prose prose-neutral max-w-none dark:prose-invert prose-headings:text-zinc-900 prose-p:text-zinc-800 prose-li:text-zinc-800 prose-strong:text-zinc-900 prose-a:text-blue-600 dark:prose-headings:text-zinc-100 dark:prose-p:text-zinc-300 dark:prose-li:text-zinc-300 dark:prose-strong:text-zinc-100 dark:prose-a:text-blue-400 prose-code:bg-zinc-100 dark:prose-code:bg-zinc-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-pre:bg-zinc-50 dark:prose-pre:bg-zinc-900 prose-pre:border prose-pre:border-zinc-200 dark:prose-pre:border-zinc-800 prose-img:rounded-lg">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, rehypeHighlight]}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </div>

      {/* ── Action bar ── */}
      <div className="px-5 sm:px-8 pb-6 sm:pb-8">
        <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800">
          {/* Left actions */}
          <div className="flex items-center gap-1">
            {/* Like button */}
            <button
              onClick={handleLike}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                "hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95",
                liked
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-zinc-500 dark:text-zinc-400"
              )}
              title={liked ? "取消点赞" : "点赞"}
            >
              <svg
                className="h-5 w-5"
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
              <span>{liked ? "已赞" : "点赞"}</span>
              {post._count.likes > 0 && (
                <span className="tabular-nums">{formatNumber(post._count.likes)}</span>
              )}
            </button>

            {/* Favorite button */}
            <button
              onClick={handleFavorite}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                "hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95",
                favorited
                  ? "text-amber-500 dark:text-amber-400"
                  : "text-zinc-500 dark:text-zinc-400"
              )}
              title={favorited ? "取消收藏" : "收藏"}
            >
              <svg
                className="h-5 w-5"
                fill={favorited ? "currentColor" : "none"}
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                />
              </svg>
              <span>{favorited ? "已收藏" : "收藏"}</span>
              {post._count.favorites > 0 && (
                <span className="tabular-nums">{formatNumber(post._count.favorites)}</span>
              )}
            </button>

            {/* Share button */}
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 dark:text-zinc-400 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95"
              title="分享"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"
                />
              </svg>
              <span className="hidden sm:inline">分享</span>
            </button>
          </div>

          {/* Right actions — edit / delete */}
          {canEditDelete && (
            <div className="flex items-center gap-1">
              {isOwner && (
                <Link
                  href={`/p/${post.slug}/edit`}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 dark:text-zinc-400 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                    />
                  </svg>
                  <span className="hidden sm:inline">编辑</span>
                </Link>
              )}

              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-red-500 dark:text-red-400 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <svg
                    className="h-4 w-4"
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
                    className="rounded-lg px-3 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors active:scale-95"
                  >
                    确认删除
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    取消
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
