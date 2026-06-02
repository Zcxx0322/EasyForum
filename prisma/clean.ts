import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🧹 开始清理数据...\n");

  // Delete all user-generated content
  console.log("  删除通知...");
  await prisma.notification.deleteMany();

  console.log("  删除点赞...");
  await prisma.like.deleteMany();

  console.log("  删除收藏...");
  await prisma.favorite.deleteMany();

  console.log("  删除帖子标签关联...");
  await prisma.postTag.deleteMany();

  console.log("  删除回复...");
  await prisma.comment.deleteMany();

  console.log("  删除帖子...");
  await prisma.post.deleteMany();

  console.log("  删除标签...");
  await prisma.tag.deleteMany();

  console.log("  删除板块...");
  await prisma.category.deleteMany();

  console.log("  删除反馈...");
  await prisma.feedback.deleteMany();

  console.log("  删除普通用户和版主...");
  await prisma.user.deleteMany({
    where: { role: { not: "ADMIN" } },
  });

  // Reset admin password to 123456
  const passwordHash = await hash("123456", 12);
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
  });

  if (admin) {
    await prisma.user.update({
      where: { id: admin.id },
      data: { passwordHash },
    });
    console.log(`\n✅ 管理员账号已保留: ${admin.email}`);
  } else {
    // Create admin if not exists
    await prisma.user.create({
      data: {
        username: "admin",
        email: "admin@easyforum.com",
        passwordHash,
        role: "ADMIN",
        bio: "论坛管理员",
      },
    });
    console.log("\n✅ 已创建管理员账号: admin@easyforum.com");
  }

  // Create default categories
  const categories = [
    {
      name: "技术交流",
      slug: "tech",
      description: "编程技术、架构设计、开发工具等话题",
      sortOrder: 0,
    },
    {
      name: "产品讨论",
      slug: "product",
      description: "产品设计、用户体验、需求分析",
      sortOrder: 1,
    },
    {
      name: "职场生活",
      slug: "career",
      description: "职业发展、面试经验、工作日常",
      sortOrder: 2,
    },
    {
      name: "资源共享",
      slug: "resources",
      description: "教程、工具、书籍、开源项目推荐",
      sortOrder: 3,
    },
    {
      name: "站务公告",
      slug: "announcements",
      description: "论坛公告、规则、反馈（仅限版主和管理员发帖）",
      sortOrder: 4,
    },
  ];

  for (const cat of categories) {
    await prisma.category.create({ data: cat });
  }
  console.log(`✅ 已创建 ${categories.length} 个默认板块`);

  console.log("\n🎉 清理完成！平台已恢复初始状态。");
  console.log("\n📋 管理员账号：");
  console.log("  邮箱: admin@easyforum.com");
  console.log("  密码: 123456");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("清理失败:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
