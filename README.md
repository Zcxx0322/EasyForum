# EasyForum

一个简洁、现代、适合中文用户的社区论坛。基于 Next.js 16 + TypeScript + Tailwind CSS 4 + Prisma + PostgreSQL 构建。
---

## 目录

- [功能特性](#功能特性)
- [快速开始](#快速开始)
- [命令参考](#命令参考)
- [项目结构](#项目结构)
- [技术栈](#技术栈)
- [平台自定义指南](#平台自定义指南)
  - [修改站点名称和 Meta 信息](#1-修改站点名称和-meta-信息)
  - [更换 Logo 和 Favicon](#2-更换-logo-和-favicon)
  - [调整主题颜色](#3-调整主题颜色)
  - [修改默认板块](#4-修改默认板块)
  - [调整字体](#5-调整字体)
  - [修改限流策略](#6-修改限流策略)
  - [调整权限模型](#7-调整权限模型)
  - [自定义通知文案](#8-自定义通知文案)
  - [添加 OAuth 登录](#9-添加-oauth-登录)
  - [国际化（多语言）](#10-国际化多语言)
  - [部署到生产环境](#11-部署到生产环境)
- [API 接口参考](#api-接口参考)
- [常见问题](#常见问题)
- [License](#license)

---

## 功能特性

| 模块 | 功能 |
|------|------|
| 用户系统 | 注册、登录、退出、个人资料编辑、三级角色（用户/版主/管理员） |
| 论坛首页 | 板块列表、热门标签云、站点统计、最新/最热/最多回复排序 |
| 板块 | 按分类浏览帖子、分页、排序 |
| 帖子 | 发帖（Markdown）、编辑、删除、置顶、浏览量统计 |
| 回复 | 多层嵌套回复、编辑、删除、Markdown 渲染 |
| 标签 | 标签云（按热度缩放）、标签浏览页 |
| 搜索 | 标题+内容全文搜索 |
| 互动 | 点赞帖子/回复、收藏帖子 |
| 通知 | 铃铛图标+红色未读徽标、通知列表、点赞/回复通知 |
| 管理后台 | 用户管理（角色变更）、帖子管理（置顶/删除）、板块管理（增删改）、反馈管理 |
| 主题 | 深色/浅色模式切换（原生实现，零闪烁） |
| 安全 | Zod 输入校验、XSS 防护、API 限流、权限中间件 |

---

## 快速开始

### 环境要求

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14
- **npm** ≥ 9

### 1. 克隆项目

```bash
git clone https://github.com/Zcxx0322/EasyForum.git
cd easyforum
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env`，修改数据库连接信息：

```env
DATABASE_URL="postgresql://用户名:密码@localhost:5432/easyforum?schema=public"
AUTH_SECRET="生成一个随机密钥"
AUTH_URL="http://localhost:3000"
```

生成 `AUTH_SECRET`：

```bash
openssl rand -base64 32
```

### 4. 创建数据库

```bash
# PostgreSQL 中创建数据库
createdb -U postgres easyforum

# 或者用 psql
psql -U postgres -c "CREATE DATABASE easyforum;"
```

### 5. 推送数据库 Schema

```bash
npx prisma db push
```

### 6. 初始化板块和管理员

```bash
npm run db:clean
```

### 7. 启动

```bash
npm run dev
```

打开 <http://localhost:3000>，用管理员账号登录：

| 邮箱 | 密码 |
|------|------|
| admin@easyforum.com | 123456 |

---

## 命令参考

```bash
# ── 开发 ──
npm run dev              # 启动开发服务器（监听所有网络接口）
npm run build            # 生产构建
npm run start            # 启动生产服务器
npm run lint             # ESLint 检查

# ── 数据库 ──
npm run db:push          # 推送 schema 到数据库（开发阶段推荐）
npm run db:migrate       # 生成迁移文件（需要 CREATE DATABASE 权限）
npm run db:clean         # 清空数据，保留管理员 + 重建默认板块
npm run db:seed          # 填充演示数据（用户、帖子、回复等）
npm run db:studio        # 打开 Prisma Studio 可视化管理
npm run db:reset         # 重置数据库（删除所有数据）

# ── 测试 ──
npm test                 # 运行全部测试
npm run test:watch       # 监听模式
```

---

## 项目结构

```
easyforum/
├── prisma/
│   ├── schema.prisma        # 数据库模型（12 个表）
│   ├── seed.ts              # 演示数据脚本
│   └── clean.ts             # 清理数据脚本
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── (auth)/          # 登录 / 注册
│   │   ├── admin/           # 管理后台
│   │   │   ├── users/       #   用户管理
│   │   │   ├── posts/       #   帖子管理
│   │   │   ├── categories/  #   板块管理
│   │   │   └── feedback/    #   反馈管理
│   │   ├── api/             # API 路由（20 个端点）
│   │   ├── c/[slug]/        # 板块页面
│   │   ├── p/[slug]/        # 帖子详情 + 编辑
│   │   ├── tag/[slug]/      # 标签浏览
│   │   ├── u/[username]/    # 用户主页
│   │   ├── notifications/   # 通知列表
│   │   ├── favorites/       # 我的收藏
│   │   ├── settings/        # 个人设置
│   │   ├── search/          # 搜索
│   │   ├── feedback/        # 意见反馈
│   │   ├── about/           # 关于
│   │   └── help/            # 帮助
│   ├── components/          # React 组件
│   │   ├── layout/          # Header / Footer / MobileNav
│   │   ├── ui/              # Button / Input / Modal / Tag / Card ...
│   │   ├── post/            # PostCard / PostList / PostDetail
│   │   ├── comment/         # CommentItem / CommentList / CommentForm
│   │   ├── search/          # SearchBar
│   │   └── notification/    # NotificationList
│   ├── lib/                 # 工具库
│   │   ├── auth.ts          # Auth.js 配置
│   │   ├── auth-types.ts    # Session/JWT 类型扩展
│   │   ├── prisma.ts        # Prisma 客户端单例
│   │   ├── validations.ts   # Zod 校验规则
│   │   ├── utils.ts         # 工具函数（日期格式化、slug 生成等）
│   │   ├── permissions.ts   # 权限判断（角色继承）
│   │   ├── rate-limit.ts    # 内存限流器
│   │   └── use-theme.ts     # 主题切换 Hook
│   ├── proxy.ts             # 路由鉴权中间件
│   └── __tests__/           # 测试（55 个用例）
├── vitest.config.ts
├── next.config.ts
├── tailwind 配置在 globals.css
└── package.json
```

---

## 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 框架 | Next.js (App Router) | 16 |
| 语言 | TypeScript | 5 |
| 样式 | Tailwind CSS | 4 |
| 数据库 | PostgreSQL | 14+ |
| ORM | Prisma | 6 |
| 认证 | Auth.js (NextAuth v5) | 5 beta |
| 校验 | Zod | 4 |
| Markdown | react-markdown + remark-gfm + rehype-highlight | 10 |
| Toast | react-hot-toast | 2 |
| 测试 | Vitest | 4 |

---

## 平台自定义指南

以下所有修改都不需要改动核心架构，只需要编辑对应文件即可。

### 1. 修改站点名称和 Meta 信息

**文件**: `src/app/layout.tsx`

```tsx
export const metadata: Metadata = {
  title: "你的站点名",                              // 浏览器标签页标题
  description: "你的站点描述（用于 SEO）",
};
```

### 2. 更换 Logo 和 Favicon

- **Logo 文字**: `src/components/layout/Header.tsx` 第 ~370 行，修改 `<Link>EasyForum</Link>` 中的文字
- **Logo 图片**: 替换文字为 `<Image src="/logo.svg" width={32} height={32} alt="logo" />`
- **Favicon**: 替换 `src/app/favicon.ico`
- **Open Graph 图片**: 在 `layout.tsx` 的 metadata 中添加 `openGraph.images`

### 3. 调整主题颜色

**文件**: `src/app/globals.css`

主题色使用 CSS 自定义属性，支持深色/浅色双模式：

```css
:root {
  --primary: #2563eb;           /* 主色调（蓝色） */
  --primary-foreground: #ffffff;
  --destructive: #ef4444;       /* 危险操作色（红色） */
  --radius: 0.5rem;             /* 全局圆角大小 */
  /* 修改上面的变量值即可全局生效 */
}

.dark {
  --primary: #3b82f6;           /* 深色模式主色调 */
  /* ... */
}
```

**常用配色方案**：

| 风格 | `--primary` (light) | `--primary` (dark) |
|------|---------------------|-------------------|
| 蓝色（默认） | `#2563eb` | `#3b82f6` |
| 绿色 | `#16a34a` | `#22c55e` |
| 紫色 | `#7c3aed` | `#8b5cf6` |
| 玫瑰色 | `#e11d48` | `#f43f5e` |

同时修改 Tailwind 组件中的 `blue-*` 类为对应颜色（如 `green-*`、`purple-*`）。

### 4. 修改默认板块

**文件**: `prisma/clean.ts` 和 `prisma/seed.ts`

修改 `categories` 数组：

```ts
const categories = [
  {
    name: "板块名称",
    slug: "category-slug",     // URL 中的标识符，用英文
    description: "板块描述",
    sortOrder: 0,             // 数字越小越靠前
  },
  // ...
];
```

然后在管理后台（`/admin/categories`）也可以随时增删改板块。

### 5. 调整字体

**文件**: `src/app/globals.css`

```css
body {
  font-family:
    "你的自定义字体",
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "PingFang SC", "Microsoft YaHei", sans-serif;
}
```

如果想用 Google Fonts 或自定义字体，在 `layout.tsx` 中引入：

```tsx
import { Noto_Sans_SC } from "next/font/google";
const font = Noto_Sans_SC({ subsets: ["latin"] });
```

### 6. 修改限流策略

**文件**: `src/lib/rate-limit.ts`

```ts
// 默认配置
export interface RateLimitConfig {
  limit: number;   // 时间窗口内最大请求数
  window: number;  // 时间窗口（秒）
}
```

**文件**: 各 API 路由（如 `src/app/api/posts/route.ts`）

```ts
// 发帖限流：每分钟 5 篇
const rl = rateLimit(getRateLimitKey("create-post", session.user.id), {
  limit: 5,     // 改成 10 就是每分钟 10 篇
  window: 60,   // 改成 300 就是每 5 分钟
});
```

> 当前内存限流在服务重启后会重置。生产环境建议换成 Redis 限流（Upstash 等）。

### 7. 调整权限模型

**文件**: `src/lib/permissions.ts`

```ts
// 角色层级：数字越大权限越高
export const ROLE_HIERARCHY: Record<Role, number> = {
  USER: 0,
  MODERATOR: 1,
  ADMIN: 2,
};
```

如果需要添加新角色（如 `SUPER_ADMIN`）：
1. 在 `prisma/schema.prisma` 的 `Role` 枚举中添加
2. 在 `permissions.ts` 的 `ROLE_HIERARCHY` 中添加对应层级
3. 运行 `npx prisma db push`

### 8. 自定义通知文案

通知创建分散在各 API 路由中。以点赞通知为例：

**文件**: `src/app/api/likes/route.ts`

```ts
await prisma.notification.create({
  data: {
    userId: post.userId,
    type: "LIKE",
    message: `${session.user.name || "有人"} 赞了你的帖子`,  // 修改这里
    link: `/p/${post.slug}`,
    postId,
  },
});
```

### 9. 添加 OAuth 登录

**文件**: `src/lib/auth.ts`

```ts
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({ /* 现有邮箱登录 */ }),
    GitHub({ clientId: process.env.GITHUB_ID!, clientSecret: process.env.GITHUB_SECRET! }),
    Google({ clientId: process.env.GOOGLE_ID!, clientSecret: process.env.GOOGLE_SECRET! }),
  ],
  // ...
});
```

然后在 `.env` 中添加对应的 `GITHUB_ID`、`GITHUB_SECRET` 等。

### 10. 国际化（多语言）

当前所有文案都是中文硬编码。如需多语言：

1. 创建 `src/i18n/zh-CN.ts`、`src/i18n/en.ts` 等翻译文件
2. 使用 `next-intl` 或 `react-i18next`
3. 将所有组件中的中文字符串替换为 `t("key")` 调用

### 11. 部署到生产环境

#### Vercel（推荐）

1. 代码推送到 GitHub
2. Vercel 导入项目
3. 设置环境变量（`DATABASE_URL`、`AUTH_SECRET` 等）
4. 部署

#### Docker

```bash
docker build -t easyforum .
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e AUTH_SECRET="..." \
  easyforum
```

#### 生产环境检查清单

- [ ] 将 `.env` 中的 `AUTH_SECRET` 改为随机强密码
- [ ] 数据库使用托管服务（Supabase、Neon、Railway 等）并开启 SSL
- [ ] 设置 `AUTH_URL` 为生产域名
- [ ] 限流换成 Redis（避免多实例不共享状态）
- [ ] 上传目录改为 OSS/S3
- [ ] 启用 HTTPS
- [ ] 配置备份策略

---

## API 接口参考

### 公开接口

| 方法 | 路径 | 说明 | 参数 |
|------|------|------|------|
| GET | `/api/posts` | 帖子列表 | `page`, `limit`, `sort`, `categoryId`, `tag`, `userId` |
| GET | `/api/posts/[id]` | 帖子详情 | — |
| GET | `/api/comments` | 回复列表 | `postId` 或 `userId` |
| GET | `/api/categories` | 板块列表 | — |
| GET | `/api/tags` | 标签列表 | — |
| GET | `/api/search` | 搜索帖子 | `q`, `page`, `sort`, `tag` |
| GET | `/api/users/[id]` | 用户信息 | — |
| GET | `/api/likes` | 点赞数 | `postId` 或 `commentId` |
| POST | `/api/auth/register` | 注册 | body: `{ username, email, password }` |

### 需登录

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/posts` | 发帖 |
| PATCH | `/api/posts/[id]` | 编辑帖子 |
| DELETE | `/api/posts/[id]` | 删除帖子 |
| POST | `/api/comments` | 回复 |
| PATCH | `/api/comments/[id]` | 编辑回复 |
| DELETE | `/api/comments/[id]` | 删除回复 |
| POST | `/api/likes` | 点赞/取消 |
| POST | `/api/favorites` | 收藏/取消 |
| GET | `/api/notifications` | 通知列表 |
| PATCH | `/api/notifications` | 标记已读 |
| PATCH | `/api/users/[id]` | 更新资料 |
| POST | `/api/feedback` | 提交反馈 |

### 管理员

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/users` | 用户列表 |
| POST | `/api/categories` | 创建板块 |
| PATCH | `/api/categories/[id]` | 编辑板块 |
| DELETE | `/api/categories/[id]` | 删除板块 |
| GET | `/api/feedback` | 反馈列表 |
| PATCH | `/api/feedback/[id]` | 标记已处理 |

---

## 常见问题

### Q: `npx prisma db push` 报权限错误？

确保 `.env` 中的数据库用户有建表权限。如果不行，用数据库管理工具（如 pgAdmin）手动执行：

```sql
GRANT ALL ON SCHEMA public TO 你的用户名;
ALTER SCHEMA public OWNER TO 你的用户名;
```

### Q: 局域网其他设备无法访问？

确认 `package.json` 中 `dev` 命令有 `-H 0.0.0.0`，且 `next.config.ts` 中 `allowedDevOrigins` 包含了访问 IP。

### Q: 如何重置管理员密码？

```bash
npx tsx prisma/clean.ts
```

这会重置 admin 密码为 `123456`，保留管理员账号并重建默认板块。

### Q: 如何查看数据库？

```bash
npm run db:studio
```

打开 Prisma Studio 可视化界面。

---

## License

MIT
