"use client";

import { Suspense, useState, useEffect, useCallback, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PostList, type PostCardData } from "@/components/post/PostList";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, formatNumber } from "@/lib/utils";
import toast from "react-hot-toast";

// ── Types ────────────────────────────────────────────────────────────────────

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

// ── Inner Search Component (uses useSearchParams) ─────────────────────────────

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") || "";
  const initialSort =
    (searchParams.get("sort") as SortOption) || "latest";
  const initialPage = parseInt(searchParams.get("page") || "1") || 1;

  // Search input
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);

  // Results state
  const [posts, setPosts] = useState<PostCardData[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: initialPage,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  // ── Fetch search results ─────────────────────────────────────────────────

  const fetchResults = useCallback(
    async (query: string, sortVal: SortOption, page: number) => {
      if (!query.trim()) {
        setPosts([]);
        setPagination({ page: 1, limit: 20, total: 0, totalPages: 0 });
        setLoading(false);
        setInitialLoadDone(true);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          q: query.trim(),
          sort: sortVal,
          page: String(page),
        });
        const res = await fetch(`/api/search?${params.toString()}`);
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "搜索失败");
        }
        const data = await res.json();
        setPosts(data.posts);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : "搜索失败，请稍后重试");
        setPosts([]);
      } finally {
        setLoading(false);
        setInitialLoadDone(true);
      }
    },
    []
  );

  // ── Initial load from URL params ───────────────────────────────────────

  useEffect(() => {
    if (!initialLoadDone) {
      fetchResults(initialQuery, initialSort, initialPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) {
      toast.error("请输入搜索关键词");
      return;
    }
    setActiveQuery(trimmed);
    setSort("latest");
    setCurrentPage(1);

    // Update URL
    const params = new URLSearchParams();
    params.set("q", trimmed);
    router.push(`/search?${params.toString()}`);

    fetchResults(trimmed, "latest", 1);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSort(newSort);
    setCurrentPage(1);

    // Update URL
    const params = new URLSearchParams();
    params.set("q", activeQuery);
    params.set("sort", newSort);
    router.push(`/search?${params.toString()}`);

    fetchResults(activeQuery, newSort, 1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);

    // Update URL
    const params = new URLSearchParams();
    params.set("q", activeQuery);
    params.set("sort", sort);
    params.set("page", String(page));
    router.push(`/search?${params.toString()}`);

    fetchResults(activeQuery, sort, page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* ── Search Input ─────────────────────────────────────────────── */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
            搜索帖子
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
            在论坛中搜索你感兴趣的内容
          </p>

          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1">
              <Input
                type="search"
                placeholder="输入关键词搜索帖子..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-11 text-base"
                autoFocus={!initialQuery}
              />
            </div>
            <Button type="submit" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  搜索中...
                </>
              ) : (
                <>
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
                      d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                    />
                  </svg>
                  搜索
                </>
              )}
            </Button>
          </form>

          {/* Quick clear button */}
          {activeQuery && !loading && (
            <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
              搜索关键词：
              <button
                onClick={() => {
                  setSearchInput("");
                  setActiveQuery("");
                  setPosts([]);
                  setPagination({ page: 1, limit: 20, total: 0, totalPages: 0 });
                  router.push("/search");
                }}
                className="ml-1 inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
              >
                &ldquo;{activeQuery}&rdquo;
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </p>
          )}
        </div>

        {/* ── Results area ──────────────────────────────────────────────── */}
        {!initialLoadDone && activeQuery ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : !activeQuery ? (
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
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
            }
            title="搜索帖子"
            description="输入关键词，搜索论坛中的帖子内容"
          />
        ) : (
          <>
            {/* Results header */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                {loading ? (
                  <div className="h-5 w-48 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
                ) : (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    找到{" "}
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatNumber(pagination.total)}
                    </span>{" "}
                    个结果关于
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      「{activeQuery}」
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Sort Tabs */}
            <div className="flex items-center gap-1 mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-0">
              {SORT_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleSortChange(tab.key)}
                  disabled={loading}
                  className={cn(
                    "relative px-4 py-2.5 text-sm font-medium transition-colors rounded-t-lg",
                    "hover:text-zinc-900 dark:hover:text-zinc-100",
                    "disabled:pointer-events-none disabled:opacity-50",
                    sort === tab.key
                      ? "text-blue-600 dark:text-blue-400 after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-0.5 after:w-3/4 after:rounded-full after:bg-blue-600 dark:after:bg-blue-400"
                      : "text-zinc-500 dark:text-zinc-400"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            {loading ? (
              <div className="flex justify-center py-20">
                <LoadingSpinner size="lg" />
              </div>
            ) : error ? (
              <EmptyState
                title="搜索失败"
                description={error}
                action={
                  <Button
                    variant="outline"
                    onClick={() => fetchResults(activeQuery, sort, currentPage)}
                  >
                    重新搜索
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
                      d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                    />
                  </svg>
                }
                title="没有找到相关帖子"
                description={`未找到与「${activeQuery}」相关的帖子，请尝试其他关键词`}
                action={
                  <Link href="/">
                    <Button variant="outline">返回首页</Button>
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

            {/* Search tips at bottom */}
            {pagination.total > 0 && !loading && (
              <div className="mt-12 border-t border-zinc-200 dark:border-zinc-800 pt-6">
                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                  搜索建议
                </h3>
                <ul className="space-y-1.5 text-sm text-zinc-500 dark:text-zinc-400 list-disc pl-5">
                  <li>使用更短或更通用的关键词进行搜索</li>
                  <li>尝试不同的排序方式查找最新或最热的内容</li>
                  <li>检查关键词拼写是否有误</li>
                  <li>可以在帖子详情页查看更多相关讨论</li>
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── Search Page Fallback ─────────────────────────────────────────────────────

function SearchFallback() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse mb-8 space-y-4">
          <div className="h-8 w-32 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="h-4 w-64 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="flex gap-3">
            <div className="flex-1 h-11 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
            <div className="h-11 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
          </div>
        </div>
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    </div>
  );
}

// ── Page Export (wraps inner component in Suspense) ──────────────────────────

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchContent />
    </Suspense>
  );
}
