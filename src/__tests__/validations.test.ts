import { describe, it, expect } from "vitest";
import {
  registerSchema,
  loginSchema,
  createPostSchema,
  createCommentSchema,
} from "@/lib/validations";

describe("registerSchema", () => {
  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse({
      username: "testuser",
      email: "test@example.com",
      password: "123456",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short username", () => {
    const result = registerSchema.safeParse({
      username: "a",
      email: "test@example.com",
      password: "123456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = registerSchema.safeParse({
      username: "testuser",
      email: "invalid-email",
      password: "123456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short password", () => {
    const result = registerSchema.safeParse({
      username: "testuser",
      email: "test@example.com",
      password: "12345",
    });
    expect(result.success).toBe(false);
  });

  it("accepts Chinese characters in username", () => {
    const result = registerSchema.safeParse({
      username: "张三",
      email: "zhangsan@example.com",
      password: "123456",
    });
    expect(result.success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("accepts valid login data", () => {
    const result = loginSchema.safeParse({
      email: "test@example.com",
      password: "mypassword",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "test@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "123456",
    });
    expect(result.success).toBe(false);
  });
});

describe("createPostSchema", () => {
  it("accepts valid post data", () => {
    const result = createPostSchema.safeParse({
      title: "Test Post Title",
      content: "This is the content of the post, at least 10 chars.",
      categoryId: "cat_123",
      tags: ["javascript", "react"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects short title", () => {
    const result = createPostSchema.safeParse({
      title: "a",
      content: "This is the content of the post, at least 10 chars.",
      categoryId: "cat_123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short content", () => {
    const result = createPostSchema.safeParse({
      title: "Valid Title",
      content: "short",
      categoryId: "cat_123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing category", () => {
    const result = createPostSchema.safeParse({
      title: "Valid Title",
      content: "Valid content that is long enough.",
      categoryId: "",
    });
    expect(result.success).toBe(false);
  });

  it("limits tags to 5", () => {
    const result = createPostSchema.safeParse({
      title: "Valid Title",
      content: "Valid content that is long enough.",
      categoryId: "cat_123",
      tags: ["a", "b", "c", "d", "e", "f"],
    });
    expect(result.success).toBe(false);
  });

  it("defaults tags to empty array", () => {
    const result = createPostSchema.safeParse({
      title: "Valid Title",
      content: "Valid content that is long enough.",
      categoryId: "cat_123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toEqual([]);
    }
  });
});

describe("createCommentSchema", () => {
  it("accepts valid comment", () => {
    const result = createCommentSchema.safeParse({
      content: "This is a valid comment.",
    });
    expect(result.success).toBe(true);
  });

  it("accepts comment with optional parentId", () => {
    const result = createCommentSchema.safeParse({
      content: "This is a reply.",
      parentId: "comment_123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty comment", () => {
    const result = createCommentSchema.safeParse({
      content: "",
    });
    expect(result.success).toBe(false);
  });
});
