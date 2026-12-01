import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  adminCodeIsSet,
  codeMatches,
  cookieOptions,
  sessionToken,
  tokenIsValid,
} from "@/lib/admin.server";

describe("admin auth", () => {
  beforeEach(() => {
    process.env["ADMIN_CODE"] = " 4821 ";
  });

  afterEach(() => {
    delete process.env["ADMIN_CODE"];
  });

  it("accepts the code even when either side carries stray spaces", async () => {
    expect(await codeMatches("4821")).toBe(true);
    expect(await codeMatches("  4821  ")).toBe(true);
  });

  it("rejects a wrong code", async () => {
    expect(await codeMatches("4820")).toBe(false);
    expect(await codeMatches("")).toBe(false);
  });

  it("round-trips the session token it hands the cookie", async () => {
    expect(await tokenIsValid(await sessionToken())).toBe(true);
    const missing: string | undefined = process.env["NOT_SET_ANYWHERE"];

    expect(await tokenIsValid("")).toBe(false);
    expect(await tokenIsValid(missing)).toBe(false);
    expect(await tokenIsValid("0".repeat(64))).toBe(false);
  });

  it("does not hand out a token that is simply the code", async () => {
    expect(await sessionToken()).not.toContain("4821");
  });

  it("reports a missing code instead of throwing", () => {
    expect(adminCodeIsSet()).toBe(true);
    delete process.env["ADMIN_CODE"];
    expect(adminCodeIsSet()).toBe(false);
  });

  it("sends the session cookie in a way a preview frame can keep", () => {
    expect(cookieOptions.httpOnly).toBe(true);
    expect(cookieOptions.secure).toBe(true);
    expect(cookieOptions.sameSite).toBe("none");
  });
});
