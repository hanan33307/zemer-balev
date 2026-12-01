export const ADMIN_COOKIE = "hp_admin";

const COOKIE_MAX_AGE = 60 * 60 * 12;

function adminCode(): string {
  const code = process.env["ADMIN_CODE"];
  if (code === undefined || code.length === 0) {
    throw new Error("ADMIN_CODE secret is not set");
  }
  return code;
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= (a.codePointAt(i) ?? 0) ^ (b.codePointAt(i) ?? 0);
  }
  return diff === 0;
}

export async function codeMatches(candidate: string): Promise<boolean> {
  const expected = await sha256Hex(adminCode());
  const given = await sha256Hex(candidate.trim());
  return sameString(expected, given);
}

export function sessionToken(): Promise<string> {
  return sha256Hex(`hashem-productions-admin::${adminCode()}`);
}

export async function tokenIsValid(token: string | undefined): Promise<boolean> {
  if (token === undefined || token.length === 0) {
    return false;
  }
  return sameString(await sessionToken(), token);
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: true,
  path: "/",
  maxAge: COOKIE_MAX_AGE,
} as const;
