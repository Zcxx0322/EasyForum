"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { PostList } from "@/components/post/PostList";
import type { PostCardData } from "@/components/post/PostCard";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { cn, formatNumber } from "@/lib/utils";

interface CategoryInfo {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { posts: number };
}

interface CategoryPageClientProps {
  category: CategoryInfo;
  initialPosts: PostCardData[];
  initialTotal?: number;
}

type SortOption = "latest" | "hot" | "most_replies";

const SORT_TABS: { key: SortOption; label: string }[] = [
  { key: "latest", label: "最新" },
  { key: "hot", label: "最热" },
  { key: "most_replies", label: "最多回复" },
];

export default function CategoryPageClient({
  category,
  initialPosts,
  initialTotal = 0,
}: CategoryPageClientProps) {
  const { data: session } = useSession();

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
        const url = `/api/posts?categoryId=${category.id}&sort=${sortVal}&page=${page}&limit=20`;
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
    [category.id]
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

  const handleRetry = () => {
    fetchPosts(sort, currentPage);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Category Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                {category.name}
              </h1>
              <Badge variant="info">
                {formatNumber(category._count.posts)} 个帖子
              </Badge>
            </div>
            {category.description && (
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl">
                {category.description}
              </p>
            )}
          </div>

          {session && (
            <Link href={`/new?category=${category.id}`}>
              <Button>
                <svg
                  className="h-4 w-4 mr-1.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
                发布新帖
              </Button>
            </Link>
          )}
        </div>

        {/* Breadcrumb */}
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
            {category.name}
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

      {/* Posts Content */}
      {postsLoading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : postsError ? (
        <EmptyState
          title="加载失败"
          description={postsError}
          action={
            <Button variant="outline" onClick={handleRetry}>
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
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
          }
          title="暂无帖子"
          description={`「${category.name}」板块还没有帖子，快来发表第一个吧！`}
          action={
            <Link href={`/new?category=${category.id}`}>
              <Button>发布第一个帖子</Button>
            </Link>
          }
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
