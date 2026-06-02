import Link from "next/link";
import { cn, formatDate, formatNumber, truncate } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

export interface PostCardData {
  id: string;
  title: string;
  slug: string;
  content: string;
  createdAt: Date | string;
  viewCount: number;
  pinned: boolean;
  user: {
    id: string;
    username: string;
    avatar: string | null;
  };
  category: {
    name: string;
    slug: string;
  };
  _count: {
    comments: number;
    likes: number;
  };
  tags: {
    tag: {
      id: string;
      name: string;
      slug: string;
    };
  }[];
}

interface PostCardProps {
  post: PostCardData;
  className?: string;
}

// ── Avatar placeholder ──────────────────────────────────────────────────────

function Avatar({
  src,
  username,
  size = "md",
}: {
  src: string | null;
  username: string;
  size?: "sm" | "md";
}) {
  const sizeClass = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const textClass = size === "sm" ? "text-xs" : "text-sm";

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
        textClass,
        "rounded-full flex items-center justify-center flex-shrink-0 font-medium",
        "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
      )}
    >
      {username.charAt(0).toUpperCase()}
    </span>
  );
}

// ── Stat icon helpers ───────────────────────────────────────────────────────

function StatIcon({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400"
      title={label}
      aria-label={label}
    >
      {children}
    </span>
  );
}

// ── PostCard ─────────────────────────────────────────────────────────────────

export function PostCard({ post, className }: PostCardProps) {
  const summary = truncate(
    post.content.replace(/[#*`>\[\]!\-~]/g, "").replace(/\s+/g, " ").trim(),
    120
  );

  return (
    <article
      className={cn(
        "group relative rounded-xl border border-zinc-200 dark:border-zinc-800",
        "bg-white dark:bg-zinc-900/60",
        "p-4 sm:p-5 transition-shadow hover:shadow-md dark:hover:shadow-zinc-800/50",
        className
      )}
    >
      {/* Pinned badge */}
      {post.pinned && (
        <span className="absolute -top-0.5 right-3 inline-flex items-center gap-0.5 rounded-b-md bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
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

      <div className="flex flex-col sm:flex-row sm:items-start sm:gap-4">
        {/* Author avatar — hidden on smallest screens, shown as small on sm+ */}
        <Link
          href={`/u/${post.user.username}`}
          className="hidden sm:block flex-shrink-0 mt-0.5"
        >
          <Avatar src={post.user.avatar} username={post.user.username} />
        </Link>

        {/* Main content */}
        <div className="min-w-0 flex-1 space-y-2.5">
          {/* Title row */}
          <div className="flex items-start gap-2">
            <h3 className="flex-1 min-w-0">
              <Link
                href={`/p/${post.slug}`}
                className={cn(
                  "text-base sm:text-lg font-semibold leading-snug",
                  "text-zinc-900 dark:text-zinc-100",
                  "hover:text-blue-600 dark:hover:text-blue-400",
                  "transition-colors line-clamp-2",
                  "group-hover:text-blue-600 dark:group-hover:text-blue-400"
                )}
              >
                {post.title}
              </Link>
            </h3>
          </div>

          {/* Summary text */}
          {summary && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
              {summary}
            </p>
          )}

          {/* Meta row: author (mobile), category, tags, time */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {/* Mobile-only author */}
            <Link
              href={`/u/${post.user.username}`}
              className="inline-flex items-center gap-1.5 sm:hidden"
            >
              <Avatar
                src={post.user.avatar}
                username={post.user.username}
                size="sm"
              />
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {post.user.username}
              </span>
            </Link>

            {/* Desktop author name */}
            <Link
              href={`/u/${post.user.username}`}
              className="hidden sm:inline text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {post.user.username}
            </Link>

            {/* Category badge */}
            <Link
              href={`/c/${post.category.slug}`}
              className="inline-flex items-center rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              {post.category.name}
            </Link>

            {/* Tags */}
            {post.tags.length > 0 && (
              <span className="inline-flex items-center gap-1 flex-wrap">
                {post.tags.slice(0, 3).map(({ tag }) => (
                  <Link
                    key={tag.id}
                    href={`/tag/${tag.slug}`}
                    className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
                  >
                    {tag.name}
                  </Link>
                ))}
                {post.tags.length > 3 && (
                  <span className="text-[11px] text-zinc-400">
                    +{post.tags.length - 3}
                  </span>
                )}
              </span>
            )}

            {/* Time */}
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {formatDate(post.createdAt)}
            </span>
          </div>
        </div>

        {/* Stats column (right side on desktop) */}
        <div className="flex sm:flex-col items-center gap-3 sm:gap-2 mt-3 sm:mt-0.5 sm:ml-2 flex-shrink-0">
          <StatIcon label="回复数">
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
                d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z"
              />
            </svg>
            {formatNumber(post._count.comments)}
          </StatIcon>

          <StatIcon label="浏览数">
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
            {formatNumber(post.viewCount)}
          </StatIcon>

          <StatIcon label="点赞数">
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
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
            {formatNumber(post._count.likes)}
          </StatIcon>
        </div>
      </div>
    </article>
  );
}
