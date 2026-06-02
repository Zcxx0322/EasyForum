"use client";

import Link from "next/link";

/* ------------------------------------------------------------------ */
/*  Inline Avatar primitive                                           */
/* ------------------------------------------------------------------ */

function Avatar({
  src,
  fallback,
  size = 32,
}: {
  src?: string | null;
  fallback: string;
  size?: number;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={fallback}
        width={size}
        height={size}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200 font-medium shrink-0 select-none text-xs"
      style={{ width: size, height: size }}
    >
      {fallback.slice(0, 1).toUpperCase()}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  isAdmin: boolean;
  userImage?: string | null;
  userInitial: string;
  username: string;
  onSignOut: () => void;
}

/* ------------------------------------------------------------------ */
/*  MobileNav                                                         */
/* ------------------------------------------------------------------ */

export function MobileNav({
  open,
  onClose,
  isLoggedIn,
  isAdmin,
  userImage,
  userInitial,
  username,
  onSignOut,
}: MobileNavProps) {
  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 md:hidden ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-out panel */}
      <nav
        className={`fixed top-0 left-0 z-50 h-full w-72 max-w-[85vw] bg-white dark:bg-zinc-900 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden flex flex-col ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="移动端导航"
      >
        {/* Panel header */}
        <div className="flex items-center justify-between px-4 h-14 border-b border-zinc-200 dark:border-zinc-800">
          <Link
            href="/"
            onClick={onClose}
            className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            EasyForum
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
            aria-label="关闭菜单"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Nav links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5 shrink-0"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
              />
            </svg>
            首页
          </Link>

          <Link
            href="/search"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5 shrink-0"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
            搜索
          </Link>

          {isLoggedIn && (
            <Link
              href="/notifications"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 shrink-0"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                />
              </svg>
              通知
            </Link>
          )}

          {/* Divider */}
          <div className="my-3 border-t border-zinc-200 dark:border-zinc-800" />

          {/* User section or auth buttons */}
          {isLoggedIn ? (
            <>
              {/* User profile header */}
              <div className="flex items-center gap-3 px-3 py-2.5">
                <Avatar src={userImage} fallback={userInitial} size={40} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {username}
                  </p>
                </div>
              </div>

              <Link
                href={`/u/${username}`}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
              >
                个人资料
              </Link>
              <Link
                href="/favorites"
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
              >
                我的收藏
              </Link>
              <Link
                href="/settings"
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
              >
                设置
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
                >
                  管理后台
                </Link>
              )}

              <button
                type="button"
                onClick={onSignOut}
                className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors"
              >
                退出
              </button>
            </>
          ) : (
            <div className="px-3 py-2 space-y-2">
              <Link
                href="/login"
                onClick={onClose}
                className="flex items-center justify-center w-full rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
              >
                登录
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="flex items-center justify-center w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
              >
                注册
              </Link>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
