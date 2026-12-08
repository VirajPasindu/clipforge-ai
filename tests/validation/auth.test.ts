import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "@/lib/validation/auth";

describe("signInSchema", () => {
  it("accepts a valid email and non-empty password", () => {
    const result = signInSchema.safeParse({ email: "user@example.com", password: "hunter2" });
    expect(result.success).toBe(true);
  });

  it("rejects a malformed email", () => {
    const result = signInSchema.safeParse({ email: "not-an-email", password: "hunter2" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = signInSchema.safeParse({ email: "user@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("signUpSchema", () => {
  it("accepts a valid signup payload", () => {
    const result = signUpSchema.safeParse({
      email: "user@example.com",
      password: "a-strong-password",
      displayName: "Ada Lovelace",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = signUpSchema.safeParse({
      email: "user@example.com",
      password: "short",
      displayName: "Ada",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing display name", () => {
    const result = signUpSchema.safeParse({
      email: "user@example.com",
      password: "a-strong-password",
      displayName: "",
    });
    expect(result.success).toBe(false);
  });

  it("trims whitespace from email and display name", () => {
    const result = signUpSchema.safeParse({
      email: "  user@example.com  ",
      password: "a-strong-password",
      displayName: "  Ada  ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("user@example.com");
      expect(result.data.displayName).toBe("Ada");
    }
  });
});
