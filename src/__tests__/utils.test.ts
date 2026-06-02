import { describe, it, expect } from "vitest";
import {
  cn,
  formatDate,
  formatNumber,
  slugify,
  truncate,
  sanitizeHtml,
} from "@/lib/utils";

describe("cn", () => {
  it("combines class names", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("filters falsy values", () => {
    expect(cn("a", false, undefined, null, "b")).toBe("a b");
  });

  it("handles boolean conditions", () => {
    expect(cn("base", true && "active")).toBe("base active");
    expect(cn("base", false && "active")).toBe("base");
  });
});

describe("formatDate", () => {
  it('returns "刚刚" for recent dates', () => {
    expect(formatDate(new Date())).toBe("刚刚");
  });

  it("returns minutes ago", () => {
    const date = new Date(Date.now() - 5 * 60000);
    expect(formatDate(date)).toBe("5 分钟前");
  });

  it("returns hours ago", () => {
    const date = new Date(Date.now() - 3 * 3600000);
    expect(formatDate(date)).toBe("3 小时前");
  });

  it("returns days ago", () => {
    const date = new Date(Date.now() - 2 * 86400000);
    expect(formatDate(date)).toBe("2 天前");
  });

  it("returns date string for older dates", () => {
    const date = new Date("2024-01-15");
    expect(formatDate(date)).toBe("2024-01-15");
  });
});

describe("formatNumber", () => {
  it("returns string for small numbers", () => {
    expect(formatNumber(5)).toBe("5");
    expect(formatNumber(999)).toBe("999");
  });

  it("formats thousands with k", () => {
    expect(formatNumber(1500)).toBe("1.5k");
    expect(formatNumber(5000)).toBe("5.0k");
  });

  it("formats ten thousands with 万", () => {
    expect(formatNumber(15000)).toBe("1.5万");
    expect(formatNumber(100000)).toBe("10.0万");
  });
});

describe("slugify", () => {
  it("converts to lowercase", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("replaces spaces with hyphens", () => {
    expect(slugify("hello world test")).toBe("hello-world-test");
  });

  it("removes special characters", () => {
    expect(slugify("hello!@#world")).toBe("hello-world");
  });

  it("handles Chinese characters", () => {
    expect(slugify("你好世界")).toBe("你好世界");
  });

  it("removes leading/trailing hyphens", () => {
    expect(slugify("--hello--")).toBe("hello");
  });
});

describe("truncate", () => {
  it("returns string if within length", () => {
    expect(truncate("hello", 10)).toBe("hello");
  });

  it("truncates with ellipsis", () => {
    expect(truncate("hello world this is long", 10)).toBe(
      "hello worl..."
    );
  });
});

describe("sanitizeHtml", () => {
  it("removes script tags", () => {
    expect(sanitizeHtml('<script>alert("xss")</script>')).toBe("");
  });

  it("removes onerror handlers", () => {
    expect(sanitizeHtml('<img onerror="alert(1)">')).toBe("<img >");
  });

  it("keeps safe HTML intact", () => {
    expect(sanitizeHtml("<p>hello</p>")).toBe("<p>hello</p>");
  });
});
