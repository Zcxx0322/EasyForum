import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        {/* Copyright */}
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          &copy; {currentYear} EasyForum. 保留所有权利。
        </p>

        {/* Links */}
        <nav className="flex items-center gap-6">
          <Link
            href="/about"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
          >
            关于
          </Link>
          <Link
            href="/help"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
          >
            帮助
          </Link>
          <Link
            href="/feedback"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
          >
            反馈
          </Link>
        </nav>

        {/* Powered by */}
        <p className="text-sm text-zinc-400 dark:text-zinc-500">
          Powered by Next.js
        </p>
      </div>
    </footer>
  );
}
