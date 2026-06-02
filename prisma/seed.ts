import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 开始填充种子数据...");

  // ── Clean existing data ──
  await prisma.notification.deleteMany();
  await prisma.like.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.postTag.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // ── Users ──
  const passwordHash = await hash("123456", 12);

  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@easyforum.com",
      passwordHash,
      role: "ADMIN",
      bio: "论坛管理员",
    },
  });

  const moderator = await prisma.user.create({
    data: {
      username: "moderator",
      email: "mod@easyforum.com",
      passwordHash,
      role: "MODERATOR",
      bio: "论坛版主",
    },
  });

  const user1 = await prisma.user.create({
    data: {
      username: "zhangsan",
      email: "zhangsan@easyforum.com",
      passwordHash,
      bio: "热爱技术的全栈开发者",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      username: "lisi",
      email: "lisi@easyforum.com",
      passwordHash,
      bio: "产品经理，喜欢讨论用户体验",
    },
  });

  const user3 = await prisma.user.create({
    data: {
      username: "wangwu",
      email: "wangwu@easyforum.com",
      passwordHash,
      bio: "后端工程师，Java / Go",
    },
  });

  console.log("✅ 用户创建完成");

  // ── Categories ──
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: "技术交流",
        slug: "tech",
        description: "编程技术、架构设计、开发工具等话题",
        sortOrder: 0,
      },
    }),
    prisma.category.create({
      data: {
        name: "产品讨论",
        slug: "product",
        description: "产品设计、用户体验、需求分析",
        sortOrder: 1,
      },
    }),
    prisma.category.create({
      data: {
        name: "职场生活",
        slug: "career",
        description: "职业发展、面试经验、工作日常",
        sortOrder: 2,
      },
    }),
    prisma.category.create({
      data: {
        name: "资源共享",
        slug: "resources",
        description: "教程、工具、书籍、开源项目推荐",
        sortOrder: 3,
      },
    }),
    prisma.category.create({
      data: {
        name: "站务公告",
        slug: "announcements",
        description: "论坛公告、规则、反馈",
        sortOrder: 4,
      },
    }),
  ]);

  console.log("✅ 板块创建完成");

  // ── Tags ──
  const tags = await Promise.all([
    prisma.tag.create({ data: { name: "JavaScript", slug: "javascript" } }),
    prisma.tag.create({ data: { name: "TypeScript", slug: "typescript" } }),
    prisma.tag.create({ data: { name: "React", slug: "react" } }),
    prisma.tag.create({ data: { name: "Next.js", slug: "nextjs" } }),
    prisma.tag.create({ data: { name: "Node.js", slug: "nodejs" } }),
    prisma.tag.create({ data: { name: "Python", slug: "python" } }),
    prisma.tag.create({ data: { name: "数据库", slug: "database" } }),
    prisma.tag.create({ data: { name: "DevOps", slug: "devops" } }),
    prisma.tag.create({ data: { name: "后端", slug: "backend" } }),
    prisma.tag.create({ data: { name: "前端", slug: "frontend" } }),
    prisma.tag.create({ data: { name: "职业规划", slug: "career-planning" } }),
    prisma.tag.create({ data: { name: "开源", slug: "opensource" } }),
  ]);

  console.log("✅ 标签创建完成");

  // ── Posts ──
  const postsData = [
    {
      title: "Next.js 14 发布了！Server Actions 正式稳定",
      slug: "nextjs-14-released",
      content: `# Next.js 14 正式发布 🎉

经过长时间的开发和社区反馈，**Next.js 14** 终于正式发布了！

## 主要更新

### 1. Server Actions 稳定版
Server Actions 现在已经是稳定功能，可以在生产环境中放心使用。这大大简化了表单处理和数据变更的逻辑。

\`\`\`tsx
// app/actions.ts
"use server";

export async function createPost(formData: FormData) {
  const title = formData.get("title");
  // 直接操作数据库
  await db.post.create({ data: { title } });
}
\`\`\`

### 2. 部分预渲染 (Partial Prerendering)
这是一个非常激动人心的功能，允许你在同一个页面中混合静态和动态内容。

### 3. Turbopack 改进
Turbopack 现在快了 53%（在大型应用中），并且通过了更多测试。

### 4. 元数据改进
现在有了更好的 SEO 支持，包括动态 OG 图片生成。

## 升级建议

如果你正在使用 Next.js 13，升级到 14 非常平滑，没有重大 breaking changes。建议尽快升级体验新特性！

大家觉得这次更新怎么样？欢迎在评论区讨论 👇`,
      userId: user1.id,
      categoryId: categories[0].id,
      pinned: true,
      viewCount: 1523,
      tags: ["Next.js", "React", "JavaScript"],
    },
    {
      title: "TypeScript 5.5 新特性一览",
      slug: "typescript-55-features",
      content: `# TypeScript 5.5 新特性

## 推断类型谓词 (Inferred Type Predicates)
这是 5.5 最令人兴奋的特性之一。现在 TypeScript 可以自动推断类型守卫：

\`\`\`typescript
// 之前需要手动标注
function isString(x: unknown): x is string {
  return typeof x === "string";
}

// 现在 TypeScript 自动推断！
function isString(x: unknown) {
  return typeof x === "string";
}
\`\`\`

## 控制流中的常量索引访问
对于常量索引的访问，TypeScript 现在能更好地收窄类型。

## JSDoc 导入类型
现在可以直接在 JSDoc 中使用 \`@import\` 标签。

## 性能改进
5.5 在类型检查速度上又有提升，大型项目的构建时间减少约 5-10%。

---

总结：虽然是小版本更新，但推断类型谓词这个特性非常实用，减少了大量样板代码。`,
      userId: user1.id,
      categoryId: categories[0].id,
      viewCount: 896,
      tags: ["TypeScript", "JavaScript"],
    },
    {
      title: "如何设计一个好的用户注册流程？",
      slug: "design-register-flow",
      content: `# 如何设计一个好的用户注册流程？

作为一个产品经理，我最近在做注册流程的优化。分享一些心得：

## 核心原则

### 1. 降低摩擦
- 少即是多：只收集必要信息
- 提供第三方登录（GitHub、Google 等）
- 分步收集信息，不要一次要太多

### 2. 即时反馈
- 实时验证（用户名可用性、密码强度）
- 清晰的错误提示
- 成功后明确的引导

### 3. 建立信任
- 说明为什么需要某些信息
- 展示隐私政策链接
- 专业的设计和文案

## 我的设计

\`\`\`
第1步：邮箱 + 密码（2个字段）
第2步：用户名 + 头像（可选）
第3步：兴趣标签（可选，用于推荐内容）
\`\`\`

## 验证码的取舍

我个人倾向于：
- 新用户：邮箱验证码
- 老用户：无需验证码
- 可疑行为：滑块验证

---

大家都遇到过哪些让你印象深刻（好或坏）的注册体验？欢迎分享！`,
      userId: user2.id,
      categoryId: categories[1].id,
      viewCount: 2341,
      tags: ["产品设计", "用户体验"],
    },
    {
      title: "我的 2024 年技术栈推荐",
      slug: "2024-tech-stack",
      content: `# 我的 2024 技术栈推荐

## 前端

| 场景 | 推荐 | 理由 |
|------|------|------|
| 全栈应用 | **Next.js** | 生态完善，性能好 |
| SPA | **Vite + React** | 开发体验极佳 |
| 移动端 | **React Native / Expo** | 一套代码多端运行 |
| CSS | **Tailwind CSS** | 原子化CSS效率高 |

## 后端

| 场景 | 推荐 | 理由 |
|------|------|------|
| API 服务 | **Go + Gin** | 高性能、部署简单 |
| 快速开发 | **Nest.js** | 架构清晰 |
| AI/数据 | **Python + FastAPI** | ML 生态好 |

## 数据库

- **PostgreSQL** 基本是万能选择
- **Redis** 用于缓存和队列
- **SQLite** 用于小型项目和边缘设备

## DevOps

- **Docker** 容器化必备
- **GitHub Actions** CI/CD
- **Vercel / Railway** 快速部署

---

大家目前在用什么技术栈？有没有什么新工具推荐？`,
      userId: user3.id,
      categoryId: categories[0].id,
      viewCount: 3456,
      tags: ["全栈", "DevOps"],
    },
    {
      title: "分享几个好用的 VSCode 插件",
      slug: "vscode-extensions",
      content: `# 分享几个好用的 VSCode 插件

## 1. Error Lens ⭐
把错误信息直接显示在代码行内，不用悬停查看。效率提升巨大！

## 2. GitLens
Git 集成增强，查看 blame、历史、比较等功能非常方便。

## 3. Pretty TypeScript Errors
把 TypeScript 的类型错误变得更易读。

## 4. Tailwind CSS IntelliSense
写 Tailwind 时自动补全、预览颜色。

## 5. Thunder Client
轻量级的 API 测试工具，比 Postman 轻很多，直接在 VSCode 里用。

## 6. Better Comments
让注释有不同的颜色，TODO、FIXME、NOTE 等一眼就能看到。

---

插件不在多，适合自己就好。我一般控制在 20 个以内。

你们有哪些必装的插件？评论区互相种草 😄`,
      userId: user1.id,
      categoryId: categories[3].id,
      viewCount: 678,
      tags: ["工具", "开发环境"],
    },
    {
      title: "【公告】EasyForum上线啦！欢迎各位的到来",
      slug: "welcome-announcement",
      content: `# 🎉 EasyForum正式上线！

大家好，欢迎来到**EasyForum**！

## 关于本站

这是一个面向中文用户的社区论坛，我们致力于打造一个**简洁、友好、高质量**的讨论空间。

## 板块介绍

- **技术交流** — 编程、架构、工具等技术话题
- **产品讨论** — 产品设计、用户体验、需求分析
- **职场生活** — 职业发展、面试、工作日常
- **资源共享** — 教程、工具、开源项目推荐
- **站务公告** — 论坛公告和规则

## 基本规则

1. **友善交流**：尊重他人，禁止人身攻击
2. **内容质量**：鼓励原创内容，谢绝纯水帖
3. **合理分类**：请将帖子发到对应的板块
4. **保护隐私**：请勿公开他人隐私信息

## 反馈

如果你有任何建议或发现问题，欢迎在本板块发帖反馈！

---

期待大家在论坛的精彩分享 🚀`,
      userId: admin.id,
      categoryId: categories[4].id,
      pinned: true,
      viewCount: 5678,
      tags: ["公告"],
    },
    {
      title: "从零开始学 Rust：为什么 Rust 值得学习",
      slug: "learn-rust-from-scratch",
      content: `# 从零开始学 Rust

## 为什么学 Rust？

### 1. 内存安全
Rust 的所有权系统在编译时就保证了内存安全，不需要垃圾回收器。

\`\`\`rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1; // s1 的所有权转移给了 s2

    // println!("{}", s1); // 编译错误！s1 已失效
    println!("{}", s2); // 正常
}
\`\`\`

### 2. 零成本抽象
Rust 的高级特性不会带来运行时开销。

### 3. 模式匹配
\`\`\`rust
match value {
    1 => println!("一"),
    2 | 3 => println!("二或三"),
    4..=10 => println!("四到十"),
    _ => println!("其他"),
}
\`\`\`

### 4. 强大的类型系统
- 泛型
- Trait（类似接口但更强大）
- 枚举和代数数据类型

## 学习资源推荐

1. **官方文档**：《The Rust Programming Language》
2. **Rustlings**：交互式练习
3. **Rust by Example**：通过示例学习

## 适合做什么？

- 系统编程
- WebAssembly
- CLI 工具
- 网络服务
- 嵌入式开发

---

有人在一起学 Rust 吗？欢迎交流学习心得！`,
      userId: user3.id,
      categoryId: categories[0].id,
      viewCount: 1890,
      tags: ["Rust", "编程语言"],
    },
    {
      title: "远程办公两年了，分享一些心得",
      slug: "remote-work-experience",
      content: `# 远程办公两年的真实体验

从疫情开始远程办公到现在已经两年多了，想分享一下真实的体验。

## 优点

### 1. 时间灵活
不用通勤，每天省下 2 小时。可以自己安排工作时间。

### 2. 专注度高
没有开放式办公室的噪音干扰，能更专注地写代码。

### 3. 工作环境舒适
自己配置的桌椅、显示器，比公司的更舒服。

## 挑战

### 1. 沟通成本增加
即时通讯永远无法替代面对面交流。有些事情当面说一句话就清楚，线上可能要半小时。

### 2. 工作生活边界模糊
很容易\"再处理一个问题就下班\"，结果又多工作了 2 小时。

### 3. 社交需求
长期不见同事确实会有点孤独。

## 实际建议

1. **固定的工作空间**：哪怕只是一个角落，把工作和生活区域分开
2. **规律的作息**：设定明确的开始和结束时间
3. **主动沟通**：定期和同事 1-on-1，不只是聊工作
4. **多出门**：可以去咖啡厅、图书馆办公，换个环境
5. **保持运动**：在家工作更要动起来

---

远程办公的朋友们，你们有什么心得和技巧？`,
      userId: user2.id,
      categoryId: categories[2].id,
      viewCount: 4200,
      tags: ["远程办公", "职业规划", "生活方式"],
    },
  ];

  for (const postData of postsData) {
    const { tags: tagNames, ...data } = postData;

    const post = await prisma.post.create({ data });

    // Connect tags
    for (const tagName of tagNames) {
      const tag = tags.find((t) => t.name === tagName);
      if (tag) {
        await prisma.postTag.create({
          data: { postId: post.id, tagId: tag.id },
        });
      }
    }
  }

  console.log("✅ 帖子创建完成");

  // ── Comments ──
  const posts = await prisma.post.findMany();

  const welcomePost = posts.find((p) => p.slug === "welcome-announcement");
  if (welcomePost) {
    const comment1 = await prisma.comment.create({
      data: {
        content: "终于等到EasyForum上线了！界面很清爽，支持 Markdown 好评 👍",
        userId: user1.id,
        postId: welcomePost.id,
      },
    });

    await prisma.comment.create({
      data: {
        content: "感谢支持！有任何建议随时反馈。",
        userId: admin.id,
        postId: welcomePost.id,
        parentId: comment1.id,
      },
    });

    await prisma.comment.create({
      data: {
        content: "希望能增加夜间模式，晚上刷EasyForum比较舒服。",
        userId: user2.id,
        postId: welcomePost.id,
      },
    });
  }

  const techStackPost = posts.find((p) => p.slug === "2024-tech-stack");
  if (techStackPost) {
    await prisma.comment.create({
      data: {
        content: "我也强烈推荐 Tailwind CSS，用了就回不去了。刚开始觉得类名很长，习惯了之后开发速度飞快。",
        userId: user1.id,
        postId: techStackPost.id,
      },
    });

    await prisma.comment.create({
      data: {
        content: "后端推荐加一个 Go！性能好、部署简单，做微服务很合适。",
        userId: user3.id,
        postId: techStackPost.id,
      },
    });
  }

  const remotePost = posts.find((p) => p.slug === "remote-work-experience");
  if (remotePost) {
    await prisma.comment.create({
      data: {
        content: "第三条「再处理一个问题就下班」太真实了 😂",
        userId: user1.id,
        postId: remotePost.id,
      },
    });

    await prisma.comment.create({
      data: {
        content: "补充一点：投资一把好椅子和显示器真的值得，身体是革命的本钱。",
        userId: user3.id,
        postId: remotePost.id,
      },
    });
  }

  console.log("✅ 回复创建完成");

  // ── Likes ──
  if (welcomePost) {
    await prisma.like.create({
      data: { userId: user1.id, postId: welcomePost.id },
    });
    await prisma.like.create({
      data: { userId: user2.id, postId: welcomePost.id },
    });
  }

  if (techStackPost) {
    await prisma.like.create({
      data: { userId: user2.id, postId: techStackPost.id },
    });
  }

  console.log("✅ 点赞创建完成");

  console.log("\n🎉 种子数据填充完成！");
  console.log("\n📋 测试账号：");
  console.log("  管理员: admin@easyforum.com / 123456");
  console.log("  版主:   mod@easyforum.com / 123456");
  console.log("  用户:   zhangsan@easyforum.com / 123456");
  console.log("  用户:   lisi@easyforum.com / 123456");
  console.log("  用户:   wangwu@easyforum.com / 123456");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
