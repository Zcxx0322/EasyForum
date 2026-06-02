"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "@/lib/use-theme";
import { MobileNav } from "./MobileNav";

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface CategoryDropdownProps {
  categories: Category[];
  loading: boolean;
}

interface UserDropdownProps {
  username: string;
  avatar: string | null | undefined;
  isAdmin: boolean;
  onClose: () => void;
}

/* ------------------------------------------------------------------ */
/*  Simple inline UI primitives (no external UI library dependency)   */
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

function DropdownItem({
  children,
  onClick,
  href,
  danger,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
}) {
  const base =
    "block w-full text-left px-4 py-2 text-sm transition-colors rounded-md " +
    (danger
      ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
      : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800");

  if (href) {
    return (
      <Link href={href} className={base} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={base} onClick={onClick}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Category dropdown                                                 */
/* ------------------------------------------------------------------ */

function CategoryDropdown({ categories, loading }: CategoryDropdownProps) {
  if (loading) {
    return (
      <div className="absolute top-full left-0 mt-1 w-48 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 z-50">
        <p className="px-4 py-2 text-sm text-zinc-400">加载中...</p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="absolute top-full left-0 mt-1 w-48 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 z-50">
        <p className="px-4 py-2 text-sm text-zinc-400">暂无板块</p>
      </div>
    );
  }

  return (
    <div className="absolute top-full left-0 mt-1 w-48 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 z-50">
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/c/${cat.slug}`}
          className="block px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700 transition-colors"
        >
          {cat.name}
        </Link>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  User dropdown                                                     */
/* ------------------------------------------------------------------ */

function UserDropdown({ username, avatar, isAdmin, onClose }: UserDropdownProps) {
  return (
    <div className="absolute top-full right-0 mt-2 w-48 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 z-50">
      {/* Header */}
      <div className="px-4 py-2 border-b border-zinc-100 dark:border-zinc-700 mb-1">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
          {username}
        </p>
      </div>

      <DropdownItem href="/notifications" onClick={onClose}>
        通知
      </DropdownItem>
      <DropdownItem href={`/u/${username}`} onClick={onClose}>
        个人资料
      </DropdownItem>
      <DropdownItem href="/favorites" onClick={onClose}>
        我的收藏
      </DropdownItem>
      <DropdownItem href="/settings" onClick={onClose}>
        设置
      </DropdownItem>
      {isAdmin && (
        <DropdownItem href="/admin" onClick={onClose}>
          管理后台
        </DropdownItem>
      )}

      <div className="border-t border-zinc-100 dark:border-zinc-700 mt-1 pt-1">
        <DropdownItem
          danger
          onClick={() => {
            onClose();
            signOut({ callbackUrl: "/" });
          }}
        >
          退出
        </DropdownItem>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook – close dropdowns on outside click / Escape                  */
/* ------------------------------------------------------------------ */

function useCloseOnOutside(refs: React.RefObject<HTMLElement | null>[], onClose: () => void) {
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      const inside = refs.some((r) => r.current?.contains(target));
      if (!inside) onClose();
    }

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [refs, onClose]);
}

/* ------------------------------------------------------------------ */
/*  Header                                                            */
/* ------------------------------------------------------------------ */

export function Header() {
  const { data: session, status } = useSession();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catLoading, setCatLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const categoryRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isLoggedIn = status === "authenticated";
  const isAdmin = session?.user?.role === "ADMIN";
  const userInitial =
    session?.user?.name?.slice(0, 1) ?? session?.user?.email?.slice(0, 1) ?? "U";

  // Prevent hydration mismatch for theme toggle icons
  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch categories when dropdown opens
  useEffect(() => {
    if (categoryOpen) {
      setCatLoading(true);
      fetch("/api/categories")
        .then((res) => res.json())
        .then((data: Category[]) => setCategories(data))
        .catch(() => setCategories([]))
        .finally(() => setCatLoading(false));
    }
  }, [categoryOpen]);

  // Poll unread notifications count
  useEffect(() => {
    if (!isLoggedIn) {
      setUnreadCount(0);
      return;
    }

    function fetchUnread() {
      fetch("/api/notifications")
        .then((res) => res.json())
        .then((data: { unreadCount: number }) =>
          setUnreadCount(data.unreadCount ?? 0)
        )
        .catch(() => {});
    }

    fetchUnread();
    const interval = setInterval(fetchUnread, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, [isLoggedIn]);

  // Close dropdowns on outside click / Escape
  const closeAll = useCallback(() => {
    setCategoryOpen(false);
    setUserMenuOpen(false);
  }, []);

  useCloseOnOutside([categoryRef, userMenuRef], closeAll);

  // Lock body scroll when mobile nav is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Auth buttons (unauthenticated)
  const authButtons = (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
      >
        登录
      </Link>
      <Link
        href="/register"
        className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
      >
        注册
      </Link>
    </div>
  );

  // User avatar + dropdown (authenticated)
  const userSection = isLoggedIn ? (
    <div className="relative" ref={userMenuRef}>
      <button
        type="button"
        onClick={() => {
          setUserMenuOpen((v) => !v);
          setCategoryOpen(false);
        }}
        className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:ring-2 hover:ring-zinc-300 dark:hover:ring-zinc-600"
        aria-label="用户菜单"
      >
        <Avatar
          src={session?.user?.image}
          fallback={userInitial}
          size={32}
        />
      </button>

      {userMenuOpen && (
        <UserDropdown
          username={session?.user?.name ?? "用户"}
          avatar={session?.user?.image}
          isAdmin={isAdmin}
          onClose={() => setUserMenuOpen(false)}
        />
      )}
    </div>
  ) : (
    authButtons
  );

  // Theme toggle icon (rendered after mount to avoid hydration mismatch)
  const themeIcon = mounted ? (
    theme === "dark" ? (
      /* Sun icon - shown in dark mode, clicking switches to light */
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-5 h-5"
      >
        <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zM10 7a3 3 0 100 6 3 3 0 000-6zM15.657 5.404a.75.75 0 10-1.06-1.06l-1.061 1.06a.75.75 0 001.06 1.06l1.06-1.06zM6.464 14.596a.75.75 0 10-1.06-1.06l-1.06 1.06a.75.75 0 001.06 1.06l1.06-1.06zM18 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 0118 10zM5 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 10zM14.596 15.657a.75.75 0 001.06-1.06l-1.06-1.061a.75.75 0 10-1.06 1.06l1.06 1.06zM5.404 6.464a.75.75 0 001.06-1.06l-1.06-1.06a.75.75 0 10-1.061 1.06l1.06 1.06z" />
      </svg>
    ) : (
      /* Moon icon - shown in light mode, clicking switches to dark */
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-5 h-5"
      >
        <path
          fillRule="evenodd"
          d="M7.455 2.004a.75.75 0 01.26.77 7 7 0 009.958 7.967.75.75 0 011.067.853A8.5 8.5 0 116.647 1.921a.75.75 0 01.808.083z"
          clipRule="evenodd"
        />
      </svg>
    )
  ) : (
    /* Placeholder to prevent layout shift during hydration */
    <span className="w-5 h-5" />
  );

  // Hamburger icon
  const hamburgerIcon = (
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
        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
      />
    </svg>
  );

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="max-w-7xl mx-auto flex h-14 items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* ---- Logo ---- */}
          <Link
            href="/"
            className="shrink-0 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 hover:opacity-80 transition-opacity"
          >
            EasyForum
          </Link>

          {/* ---- Desktop nav ---- */}
          <nav className="hidden md:flex items-center gap-1 ml-4">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              首页
            </Link>

            {/* Category dropdown */}
            <div className="relative" ref={categoryRef}>
              <button
                type="button"
                onClick={() => {
                  setCategoryOpen((v) => !v);
                  setUserMenuOpen(false);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                板块
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className={`w-4 h-4 transition-transform ${categoryOpen ? "rotate-180" : ""}`}
                >
                  <path
                    fillRule="evenodd"
                    d="M5.22 8.22a.75.75 0 011.06 0L10 11.94l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.22 9.28a.75.75 0 010-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {categoryOpen && (
                <CategoryDropdown categories={categories} loading={catLoading} />
              )}
            </div>

            <Link
              href="/search"
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              搜索
            </Link>
          </nav>

          {/* Spacer */}
          <div className="flex-1" />

          {/* ---- Right section ---- */}
          <div className="flex items-center gap-2">
            {/* Search icon (visible on mobile) */}
            <Link
              href="/search"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
              aria-label="搜索"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
            </Link>

            {/* Notification bell */}
            {isLoggedIn && (
              <Link
                href="/notifications"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
                aria-label="通知"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                  />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-[10px] font-bold text-white leading-none">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {/* Theme toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
              aria-label="切换深色模式"
            >
              {themeIcon}
            </button>

            {/* Auth / User (hidden on mobile, shown in MobileNav) */}
            <div className="hidden md:flex">{userSection}</div>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
              aria-label="打开菜单"
            >
              {hamburgerIcon}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-out navigation */}
      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        isLoggedIn={isLoggedIn}
        isAdmin={isAdmin}
        userImage={session?.user?.image}
        userInitial={userInitial}
        username={session?.user?.name ?? "用户"}
        onSignOut={() => signOut({ callbackUrl: "/" })}
      />
    </>
  );
}
