import { describe, it, expect } from "vitest";
import { hasRole, canModify, isAdmin, canAccessAdmin } from "@/lib/permissions";

describe("hasRole", () => {
  it("USER does not have MODERATOR role", () => {
    expect(hasRole("USER", "MODERATOR")).toBe(false);
  });

  it("MODERATOR has USER role", () => {
    expect(hasRole("MODERATOR", "USER")).toBe(true);
  });

  it("ADMIN has MODERATOR role", () => {
    expect(hasRole("ADMIN", "MODERATOR")).toBe(true);
  });

  it("ADMIN has ADMIN role", () => {
    expect(hasRole("ADMIN", "ADMIN")).toBe(true);
  });

  it("USER does not have ADMIN role", () => {
    expect(hasRole("USER", "ADMIN")).toBe(false);
  });

  it("returns false for undefined role", () => {
    expect(hasRole(undefined, "USER")).toBe(false);
  });
});

describe("canModify", () => {
  it("owner can modify own content", () => {
    expect(canModify("USER", "user_123", "user_123")).toBe(true);
  });

  it("non-owner user cannot modify", () => {
    expect(canModify("USER", "user_123", "user_456")).toBe(false);
  });

  it("moderator can modify others' content", () => {
    expect(canModify("MODERATOR", "user_123", "user_456")).toBe(true);
  });

  it("admin can modify others' content", () => {
    expect(canModify("ADMIN", "user_123", "user_456")).toBe(true);
  });

  it("unauthenticated user cannot modify", () => {
    expect(canModify(undefined, "user_123", undefined)).toBe(false);
  });
});

describe("isAdmin", () => {
  it("returns true for ADMIN", () => {
    expect(isAdmin("ADMIN")).toBe(true);
  });

  it("returns false for MODERATOR", () => {
    expect(isAdmin("MODERATOR")).toBe(false);
  });

  it("returns false for USER", () => {
    expect(isAdmin("USER")).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isAdmin(undefined)).toBe(false);
  });
});

describe("canAccessAdmin", () => {
  it("admin can access", () => {
    expect(canAccessAdmin("ADMIN")).toBe(true);
  });

  it("moderator cannot access", () => {
    expect(canAccessAdmin("MODERATOR")).toBe(false);
  });
});
