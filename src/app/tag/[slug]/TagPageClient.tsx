"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { PostList } from "@/components/post/PostList";
import type { PostCardData } from "@/components/post/PostCard";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { cn, formatNumber } from "@/lib/utils";

interface TagInfo {
  id: string;
  name: string;
  slug: string;
  _count: { posts: number };
}

interface TagPageClientProps {
  tag: TagInfo;
  initialPosts: PostCardData[];
  initialTotal: number;
}

type SortOption = "latest" | "hot" | "most_replies";

const SORT_TABS: { key: SortOption; label: string }[] = [
  { key: "latest", label: "最新" },
  { key: "hot", label: "最热" },
  { key: "most_replies", label: "最多回复" },
];

export default function TagPageClient({
  tag,
  initialPosts,
  initialTotal,
}: TagPageClientProps) {
  const [posts, setPosts] = useState<PostCardData[]>(initialPosts);
  const [sort, setSort] = useState<SortOption>("latest");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(
    Math.ceil(initialTotal / 20) || 1
  );
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState<string | null>(null);

  const fetchPosts = useCallback(
    async (sortVal: SortOption, page: number) => {
      setPostsLoading(true);
      setPostsError(null);
      try {
        const url = `/api/posts?tag=${tag.slug}&sort=${sortVal}&page=${page}&limit=20`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("获取帖子失败");
        const data = await res.json();
        setPosts(data.posts);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        setPostsError(
          err instanceof Error ? err.message : "加载失败，请稍后重试"
        );
        setPosts([]);
      } finally {
        setPostsLoading(false);
      }
    },
    [tag.slug]
  );

  const handleSortChange = (newSort: SortOption) => {
    setSort(newSort);
    setCurrentPage(1);
    fetchPosts(newSort, 1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchPosts(sort, page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/40 px-3 py-1 text-sm font-medium text-blue-600 dark:text-blue-400">
            # {tag.name}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            相关帖子
          </h1>
          <Badge variant="info">
            {formatNumber(tag._count.posts)} 个帖子
          </Badge>
        </div>

        <nav className="mt-4 flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            首页
          </Link>
          <svg
            className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-600"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.25 4.5l7.5 7.5-7.5 7.5"
            />
          </svg>
          <span className="text-zinc-600 dark:text-zinc-400 font-medium">
            #{tag.name}
          </span>
        </nav>
      </div>

      {/* Sort Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-0">
        {SORT_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleSortChange(tab.key)}
            className={cn(
              "relative px-4 py-2.5 text-sm font-medium transition-colors rounded-t-lg",
              "hover:text-zinc-900 dark:hover:text-zinc-100",
              sort === tab.key
                ? "text-blue-600 dark:text-blue-400 after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-0.5 after:w-3/4 after:rounded-full after:bg-blue-600 dark:after:bg-blue-400"
                : "text-zinc-500 dark:text-zinc-400"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Posts */}
      {postsLoading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : postsError ? (
        <EmptyState
          title="加载失败"
          description={postsError}
          action={
            <Button
              variant="outline"
              onClick={() => fetchPosts(sort, currentPage)}
            >
              重新加载
            </Button>
          }
        />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={
            <svg
              className="h-16 w-16"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 6h.008v.008H6V6z"
              />
            </svg>
          }
          title="暂无相关帖子"
          description={`还没有帖子使用「${tag.name}」标签`}
        />
      ) : (
        <>
          <PostList posts={posts} />
          <div className="mt-8">
            <Pagination
              currentPage={currentPage}
              totalPages={Math.max(1, totalPages)}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </div>
  );
}
