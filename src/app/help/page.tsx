import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "帮助中心 - EasyForum",
};

export default function HelpPage() {
  const sections = [
    {
      title: "如何注册账号？",
      content:
        "点击页面右上角的「注册」按钮，填写用户名、邮箱和密码即可完成注册。注册后即可发帖和回复。",
    },
    {
      title: "如何发布帖子？",
      content:
        "登录后，点击首页或板块页面的「发布新帖」按钮，选择板块、填写标题和内容后点击发布。支持 Markdown 格式排版。",
    },
    {
      title: "Markdown 常用语法",
      content: "",
      isMarkdown: true,
      markdown: `
| 效果 | 语法 |
|------|------|
| **粗体** | \`**文字**\` |
| *斜体* | \`*文字*\` |
| \`代码\` | \`\\\`代码\\\`\` |
| [链接](url) | \`[文字](url)\` |
| ![图片](url) | \`![描述](url)\` |
| > 引用 | \`> 引用文字\` |
| 代码块 | \`\`\`语言 换行 代码 换行 \`\`\`\` |
      `,
    },
    {
      title: "如何编辑或删除帖子？",
      content:
        "在帖子详情页，作者可以看到「编辑」和「删除」按钮。版主和管理员有权编辑或删除任何帖子。",
    },
    {
      title: "点赞和收藏有什么区别？",
      content:
        "点赞表示对内容的认可和喜欢；收藏是将帖子保存到个人收藏夹，方便以后查看。",
    },
    {
      title: "标签有什么用？",
      content:
        "标签帮助分类和检索帖子。发帖时可以添加最多 5 个标签，其他用户可以通过标签找到相关话题。",
    },
    {
      title: "如何联系管理员？",
      content: (
        <>
          可以在「
          <Link href="/feedback" className="text-blue-600 hover:underline">
            反馈
          </Link>
          」页面留言，或直接给管理员发送私信（功能开发中）。
        </>
      ),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto py-8">
      <nav className="text-sm text-zinc-500 mb-6">
        <Link href="/" className="hover:text-blue-600 transition-colors">
          首页
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">帮助</span>
      </nav>

      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">
        帮助中心
      </h1>

      <div className="space-y-6">
        {sections.map((section, i) => (
          <section
            key={i}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5"
          >
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              {section.title}
            </h2>
            {section.isMarkdown ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-700">
                      <th className="py-2 pr-4 font-medium text-zinc-700 dark:text-zinc-300">
                        效果
                      </th>
                      <th className="py-2 font-medium text-zinc-700 dark:text-zinc-300">
                        语法
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-zinc-600 dark:text-zinc-400">
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-4">
                        <strong>粗体</strong>
                      </td>
                      <td className="py-2">
                        <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-xs">
                          **文字**
                        </code>
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-4">
                        <em>斜体</em>
                      </td>
                      <td className="py-2">
                        <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-xs">
                          *文字*
                        </code>
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-4">
                        <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-xs">
                          代码
                        </code>
                      </td>
                      <td className="py-2">
                        <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-xs">
                          `代码`
                        </code>
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-4">
                        <span className="text-blue-600">链接</span>
                      </td>
                      <td className="py-2">
                        <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-xs">
                          [文字](url)
                        </code>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">
                        <span className="border-l-4 border-zinc-300 pl-2 text-zinc-500">
                          引用
                        </span>
                      </td>
                      <td className="py-2">
                        <code className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-xs">
                          &gt; 引用文字
                        </code>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {section.content}
              </p>
            )}
          </section>
        ))}
      </div>

      <p className="text-center text-sm text-zinc-400 mt-8">
        还有其他问题？去
        <Link href="/feedback" className="text-blue-600 hover:underline mx-1">
          反馈
        </Link>
        页面告诉我们
      </p>
    </div>
  );
}
