import { z } from "zod";

// ── User ──
export const registerSchema = z.object({
  username: z
    .string()
    .min(2, "用户名至少 2 个字符")
    .max(30, "用户名最多 30 个字符")
    .regex(/^[a-zA-Z0-9_\-一-鿿]+$/, "用户名只能包含中英文、数字、下划线和横线"),
  email: z.string().email("请输入有效的邮箱地址"),
  password: z
    .string()
    .min(6, "密码至少 6 个字符")
    .max(100, "密码最多 100 个字符"),
});

export const loginSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(1, "请输入密码"),
});

export const updateProfileSchema = z.object({
  username: z
    .string()
    .min(2, "用户名至少 2 个字符")
    .max(30, "用户名最多 30 个字符")
    .regex(/^[a-zA-Z0-9_\-一-鿿]+$/, "用户名只能包含中英文、数字、下划线和横线")
    .optional(),
  bio: z.string().max(200, "简介最多 200 个字符").optional(),
  avatar: z.string().url("头像地址不合法").optional(),
});

// ── Post ──
export const createPostSchema = z.object({
  title: z
    .string()
    .min(2, "标题至少 2 个字符")
    .max(200, "标题最多 200 个字符"),
  content: z
    .string()
    .min(10, "内容至少 10 个字符")
    .max(100000, "内容最多 100000 个字符"),
  categoryId: z.string().min(1, "请选择板块"),
  tags: z
    .array(z.string().min(1).max(30))
    .max(5, "最多 5 个标签")
    .default([]),
});

export const updatePostSchema = z.object({
  title: z
    .string()
    .min(2, "标题至少 2 个字符")
    .max(200, "标题最多 200 个字符")
    .optional(),
  content: z
    .string()
    .min(10, "内容至少 10 个字符")
    .max(100000, "内容最多 100000 个字符")
    .optional(),
  categoryId: z.string().min(1, "请选择板块").optional(),
  pinned: z.boolean().optional(),
  tags: z
    .array(z.string().min(1).max(30))
    .max(5, "最多 5 个标签")
    .optional(),
});

// ── Comment ──
export const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, "回复内容不能为空")
    .max(10000, "回复内容最多 10000 个字符"),
  parentId: z.string().nullable().optional(),
});

export const updateCommentSchema = z.object({
  content: z
    .string()
    .min(1, "回复内容不能为空")
    .max(10000, "回复内容最多 10000 个字符"),
});

// ── Category (Admin) ──
export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, "板块名称不能为空")
    .max(50, "板块名称最多 50 个字符"),
  description: z.string().max(500, "板块描述最多 500 个字符").optional(),
  sortOrder: z.number().int().default(0),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(50).optional(),
  description: z.string().max(500).optional(),
  sortOrder: z.number().int().optional(),
});

// ── Search ──
export const searchSchema = z.object({
  q: z.string().min(1).max(200),
  page: z.coerce.number().int().min(1).default(1),
  sort: z.enum(["latest", "hot", "most_replies"]).default("latest"),
  tag: z.string().optional(),
});

// ── Types ──
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
