"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { PostCard, type PostCardData } from "@/components/post/PostCard";
import type { Role } from "@prisma/client";

// ── Types ────────────────────────────────────────────────────────────────────

interface UserData {
  id: string;
  username: string;
  avatar: string | null;
  bio: string | null;
  role: Role;
  createdAt: string;
  _count: {
    posts: number;
    comments: number;
  };
}

interface UserProfileClientProps {
  user: UserData;
  initialPosts: PostCardData[];
}

// ── Avatar ───────────────────────────────────────────────────────────────────

function LargeAvatar({
  src,
  username,
}: {
  src: string | null;
  username: string;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={username}
        className="h-24 w-24 rounded-full object-cover ring-4 ring-white dark:ring-zinc-800 shadow-lg"
      />
    );
  }

  return (
    <span className="h-24 w-24 rounded-full flex items-center justify-center text-3xl font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 ring-4 ring-white dark:ring-zinc-800 shadow-lg select-none">
      {username.charAt(0).toUpperCase()}
    </span>
  );
}

// ── RoleBadge ────────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: Role }) {
  if (role === "USER") return null;

  const config: Record<string, { label: string; variant: "warning" | "danger" }> = {
    ADMIN: { label: "管理员", variant: "danger" },
    MODERATOR: { label: "版主", variant: "warning" },
  };

  const c = config[role];
  if (!c) return null;

  return <Badge variant={c.variant}>{c.label}</Badge>;
}

// ── UserProfileClient ────────────────────────────────────────────────────────

export default function UserProfileClient({
  user,
  initialPosts,
}: UserProfileClientProps) {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"posts" | "comments">("posts");

  // ── Posts state (with pagination) ──
  const [posts, setPosts] = useState<PostCardData[]>(initialPosts);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(
    initialPosts.length < 10 ? 1 : 2
  );

  // ── Comments state ──
  const [comments, setComments] = useState<
    {
      id: string;
      content: string;
      createdAt: string;
      post: {
        id: string;
        title: string;
        slug: string;
      };
    }[]
  >([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState("");

  // ── Fetch posts with pagination ──
  const fetchPosts = useCallback(
    async (page: number) => {
      setPostsLoading(true);
      setPostsError("");
      try {
        const res = await fetch(
          `/api/posts?userId=${user.id}&page=${page}&limit=10&sort=latest`
        );
        if (res.ok) {
          const data = await res.json();
          setPosts(data.posts);
          setTotalPages(data.pagination.totalPages);
        } else {
          setPosts(initialPosts);
        }
      } catch {
        setPostsError("加载帖子失败");
      } finally {
        setPostsLoading(false);
      }
    },
    [user.id, initialPosts]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(page);
      fetchPosts(page);
    },
    [fetchPosts]
  );

  // ── Fetch user's comments ──
  const fetchComments = useCallback(async () => {
    setCommentsLoading(true);
    setCommentsError("");
    try {
      const res = await fetch(`/api/comments?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        // Response is { comments, pagination } for userId queries
        setComments(data.comments || []);
      } else {
        setComments([]);
      }
    } catch {
      setCommentsError("加载评论失败");
    } finally {
      setCommentsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    if (activeTab === "comments") {
      fetchComments();
    }
  }, [activeTab, fetchComments]);

  // ── Check if viewing own profile ──
  const isOwnProfile = session?.user?.id === user.id;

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
        <span className="text-zinc-700 dark:text-zinc-300">
          {user.username}
        </span>
      </nav>

      {/* User Profile Card */}
      <Card padding="lg">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Avatar */}
          <LargeAvatar src={user.avatar} username={user.username} />

          {/* Info */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                {user.username}
              </h1>
              <RoleBadge role={user.role} />
            </div>

            {user.bio ? (
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
                {user.bio}
              </p>
            ) : (
              <p className="mt-2 text-sm text-zinc-400 dark:text-zinc-500 italic">
                暂无个人简介
              </p>
            )}

            <div className="mt-3 flex items-center justify-center sm:justify-start gap-1 text-xs text-zinc-400 dark:text-zinc-500">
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
                  d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                />
              </svg>
              加入于 {formatDate(user.createdAt)}
            </div>

            {/* Stats */}
            <div className="mt-4 flex items-center justify-center sm:justify-start gap-4">
              <Link
                href="#posts"
                onClick={() => setActiveTab("posts")}
                className="flex flex-col items-center rounded-lg bg-zinc-50 dark:bg-zinc-800/50 px-4 py-2 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                  {formatNumber(user._count.posts)}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  帖子
                </span>
              </Link>

              <Link
                href="#comments"
                onClick={() => setActiveTab("comments")}
                className="flex flex-col items-center rounded-lg bg-zinc-50 dark:bg-zinc-800/50 px-4 py-2 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                  {formatNumber(user._count.comments)}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  回复
                </span>
              </Link>
            </div>
          </div>

          {/* Edit profile button (own profile only) */}
          {isOwnProfile && (
            <div className="sm:self-start">
              <Link href="/settings">
                <Button variant="outline" size="sm">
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
                      d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                    />
                  </svg>
                  编辑资料
                </Button>
              </Link>
            </div>
          )}
        </div>
      </Card>

      {/* Tabs */}
      <div className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex gap-0 -mb-px">
          <button
            onClick={() => setActiveTab("posts")}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
              activeTab === "posts"
                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600"
            )}
          >
            发布的帖子
          </button>
          <button
            onClick={() => setActiveTab("comments")}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
              activeTab === "comments"
                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600"
            )}
          >
            参与的回复
          </button>
        </div>
      </div>

      {/* Tab content */}
      {activeTab === "posts" ? (
        <div>
          {postsLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="md" />
            </div>
          ) : postsError ? (
            <div className="flex flex-col items-center py-12">
              <p className="text-sm text-red-500 dark:text-red-400 mb-3">
                {postsError}
              </p>
              <Button variant="outline" size="sm" onClick={() => fetchPosts(currentPage)}>
                重试
              </Button>
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              title="暂无帖子"
              description="该用户还没有发布过帖子"
              icon={
                <svg
                  className="h-12 w-12"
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
            />
          ) : (
            <div className="space-y-3">
              {posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  className="mt-6"
                />
              )}
            </div>
          )}
        </div>
      ) : (
        <div>
          {commentsLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="md" />
            </div>
          ) : commentsError ? (
            <div className="flex flex-col items-center py-12">
              <p className="text-sm text-red-500 dark:text-red-400 mb-3">
                {commentsError}
              </p>
              <Button variant="outline" size="sm" onClick={fetchComments}>
                重试
              </Button>
            </div>
          ) : comments.length === 0 ? (
            <EmptyState
              title="暂无回复"
              description="该用户还没有参与过回复"
              icon={
                <svg
                  className="h-12 w-12"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                  />
                </svg>
              }
            />
          ) : (
            <div className="space-y-3">
              {comments.map((comment) => (
                <Card key={comment.id} padding="md" className="transition-colors">
                  <div className="flex items-start gap-2">
                    <svg
                      className="h-4 w-4 mt-0.5 text-zinc-400 dark:text-zinc-500 flex-shrink-0"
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
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                        {comment.content.replace(/[#*`>\[\]!\-~]/g, "").trim()}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
                        <Link
                          href={`/p/${comment.post.slug}`}
                          className="font-medium text-blue-600 dark:text-blue-400 hover:underline truncate"
                        >
                          {comment.post.title}
                        </Link>
                        <span>|</span>
                        <span>{formatDate(comment.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
