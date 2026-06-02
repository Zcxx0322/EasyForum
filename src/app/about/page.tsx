import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "关于 - EasyForum",
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto py-8">
      <nav className="text-sm text-zinc-500 mb-6">
        <Link href="/" className="hover:text-blue-600 transition-colors">
          首页
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">关于</span>
      </nav>

      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">
        关于EasyForum
      </h1>

      <div className="prose prose-neutral dark:prose-invert max-w-none prose-p:text-zinc-700 dark:prose-p:text-zinc-300 prose-headings:text-zinc-900 dark:prose-headings:text-zinc-100">
        <p>
          EasyForum是一个面向中文用户的社区讨论平台，致力于打造简洁、友好、高质量的交流空间。
        </p>

        <h2>我们的理念</h2>
        <ul>
          <li><strong>简洁至上</strong> — 去除冗余，专注于内容本身</li>
          <li><strong>尊重用户</strong> — 保护隐私，不追踪、不打扰</li>
          <li><strong>开放透明</strong> — 社区规则公开，管理透明</li>
          <li><strong>长期主义</strong> — 注重内容质量而非短期流量</li>
        </ul>

        <h2>技术栈</h2>
        <p>
          本站使用 Next.js + TypeScript + Tailwind CSS + PostgreSQL 构建，
          支持深色模式和响应式布局，为桌面和移动端用户提供一致的体验。
        </p>

        <h2>联系我们</h2>
        <p>
          如有任何问题或建议，欢迎在
          <Link href="/feedback" className="text-blue-600 hover:underline">
            反馈
          </Link>
          页面留言，或发送邮件至 admin@easyforum.com。
        </p>
      </div>
    </div>
  );
}
