"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { PostList, type PostCardData } from "@/components/post/PostList";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, formatNumber } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

interface CategoryData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  _count: { posts: number };
}

interface TagData {
  id: string;
  name: string;
  slug: string;
  _count: { posts: number };
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

type SortOption = "latest" | "hot" | "most_replies";

const SORT_TABS: { key: SortOption; label: string }[] = [
  { key: "latest", label: "最新" },
  { key: "hot", label: "最热" },
  { key: "most_replies", label: "最多回复" },
];

// ── Stats Icon helpers ───────────────────────────────────────────────────────

function StatsIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex-shrink-0">
      {children}
    </span>
  );
}

function StatsItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <StatsIcon>{icon}</StatsIcon>
      <div>
        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          {value}
        </p>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function HomePage() {
  // Posts state
  const [posts, setPosts] = useState<PostCardData[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sort, setSort] = useState<SortOption>("latest");
  const [currentPage, setCurrentPage] = useState(1);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);

  // Sidebar state
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [tags, setTags] = useState<TagData[]>([]);
  const [sidebarLoading, setSidebarLoading] = useState(true);

  // ── Fetch posts ──────────────────────────────────────────────────────────

  const fetchPosts = useCallback(async (sortVal: SortOption, page: number) => {
    setPostsLoading(true);
    setPostsError(null);
    try {
      const url = `/api/posts?sort=${sortVal}&page=${page}&limit=20`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("获取帖子失败");
      const data = await res.json();
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch (err) {
      setPostsError(err instanceof Error ? err.message : "加载失败，请稍后重试");
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  }, []);

  // ── Fetch sidebar data ────────────────────────────────────────────────────

  const fetchSidebar = useCallback(async () => {
    setSidebarLoading(true);
    try {
      const [catRes, tagRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/tags"),
      ]);
      if (catRes.ok) setCategories(await catRes.json());
      if (tagRes.ok) setTags(await tagRes.json());
    } catch {
      // Sidebar data failures are non-critical
    } finally {
      setSidebarLoading(false);
    }
  }, []);

  // ── Initial mount ─────────────────────────────────────────────────────────

  useEffect(() => {
    fetchPosts(sort, currentPage);
    fetchSidebar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────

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

  // ── Derived stats ─────────────────────────────────────────────────────────

  const postCount = pagination.total;
  const categoryCount = categories.length;
  const totalTagPosts = tags.reduce((sum, t) => sum + t._count.posts, 0);

  // ── Top tags (by post count) ──────────────────────────────────────────────

  const topTags = [...tags]
    .sort((a, b) => b._count.posts - a._count.posts)
    .slice(0, 15);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      {/* ── Hero Section ──────────────────────────────────────────────────── */}
      <section className="bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 py-10 sm:py-16">
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            欢迎来到EasyForum
          </h1>
          <p className="mt-3 text-base text-zinc-500 dark:text-zinc-400 max-w-2xl">
            在这里分享知识、交流想法、解决问题。加入我们的社区，一起讨论感兴趣的话题。
          </p>

          {/* Stats row */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <StatsItem
              icon={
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
                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                  />
                </svg>
              }
              label="帖子数"
              value={postsLoading && postCount === 0 ? "--" : formatNumber(postCount)}
            />
            <StatsItem
              icon={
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
                    d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"
                  />
                </svg>
              }
              label="板块数"
              value={sidebarLoading && categoryCount === 0 ? "--" : String(categoryCount)}
            />
            <StatsItem
              icon={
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
                    d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
                  />
                </svg>
              }
              label="讨论数"
              value={sidebarLoading && totalTagPosts === 0 ? "--" : formatNumber(totalTagPosts)}
            />
          </div>

          {/* Action button */}
          <div className="mt-8">
            <Link href="/new">
              <Button size="lg">
                <svg
                  className="h-5 w-5 mr-1.5"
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
          </div>
        </div>
      </section>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* ── Left Column: Posts ─────────────────────────────────────── */}
          <main className="flex-1 lg:w-2/3 min-w-0">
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

            {/* Content: Loading / Error / Empty / List */}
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
                      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                    />
                  </svg>
                }
                title="暂无帖子"
                description="论坛还没有任何帖子，快来发表第一个帖子吧！"
                action={
                  <Link href="/new">
                    <Button>发布第一个帖子</Button>
                  </Link>
                }
              />
            ) : (
              <>
                <PostList posts={posts} />
                <div className="mt-8">
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              </>
            )}
          </main>

          {/* ── Right Sidebar ──────────────────────────────────────────── */}
          <aside className="lg:w-1/3 space-y-6">
            {/* Categories Card */}
            <Card padding="md">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-zinc-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"
                  />
                </svg>
                板块分类
              </h2>

              {sidebarLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="sm" />
                </div>
              ) : categories.length === 0 ? (
                <p className="text-sm text-zinc-400 dark:text-zinc-500 py-4 text-center">
                  暂无板块
                </p>
              ) : (
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/c/${cat.slug}`}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 group"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-zinc-800 dark:text-zinc-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {cat.name}
                        </span>
                        {cat.description && (
                          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">
                            {cat.description}
                          </p>
                        )}
                      </div>
                      <span className="flex-shrink-0 ml-3 inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {formatNumber(cat._count.posts)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            {/* Hot Tags Card */}
            <Card padding="md">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-zinc-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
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
                热门标签
              </h2>

              {sidebarLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="sm" />
                </div>
              ) : topTags.length === 0 ? (
                <p className="text-sm text-zinc-400 dark:text-zinc-500 py-4 text-center">
                  暂无标签
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {topTags.map((t) => {
                    // Scale font size based on post count relative to max
                    const maxCount = topTags[0]?._count.posts ?? 1;
                    const ratio = t._count.posts / maxCount;
                    const fontSize =
                      ratio > 0.7
                        ? "text-sm font-semibold px-2.5 py-1"
                        : ratio > 0.3
                          ? "text-xs font-medium px-2 py-0.5"
                          : "text-[11px] px-1.5 py-0.5";
                    const color =
                      ratio > 0.7
                        ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60"
                        : ratio > 0.3
                          ? "bg-blue-50/60 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700";

                    return (
                      <Link
                        key={t.id}
                        href={`/tag/${t.slug}`}
                        className={`inline-flex items-center gap-1 rounded-full ${fontSize} ${color} transition-colors`}
                      >
                        {t.name}
                        <span className="opacity-50 tabular-nums">
                          {t._count.posts}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Stats Card */}
            <Card padding="md">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-zinc-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
                  />
                </svg>
                站点统计
              </h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">帖子数</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {postsLoading && postCount === 0 ? "--" : formatNumber(postCount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">板块数</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {sidebarLoading && categoryCount === 0 ? "--" : categoryCount}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">标签数</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {sidebarLoading && tags.length === 0 ? "--" : tags.length}
                  </span>
                </div>
              </div>
            </Card>

            {/* Publish CTA */}
            <Card padding="md" className="text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-3">
                有什么想要分享或讨论的？
              </p>
              <Link href="/new">
                <Button className="w-full">发布新帖</Button>
              </Link>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
