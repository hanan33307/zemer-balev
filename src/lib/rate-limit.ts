export interface Limit {
  bucket: string;
  perVisitor: number;
  total: number;
  windowSeconds: number;
}

const QUARTER_HOUR = 15 * 60;
const HOUR = 60 * 60;
const DAY = 24 * HOUR;

// Many visitors can share one address behind an internet filter, so the form limits are generous.
function formLimit(bucket: string): Limit {
  return { bucket, perVisitor: 15, total: 150, windowSeconds: HOUR };
}

export const LIMITS = {
  login: { bucket: "login", perVisitor: 10, total: 100, windowSeconds: QUARTER_HOUR },
  message: formLimit("message"),
  song: formLimit("song"),
  praise: formLimit("praise"),
  subscribe: formLimit("subscribe"),
  // A single tap each, and a whole yeshiva can answer from one address on the same evening.
  coming: { bucket: "coming", perVisitor: 200, total: 800, windowSeconds: HOUR },
  vote: { bucket: "vote", perVisitor: 200, total: 800, windowSeconds: HOUR },
  // Keeps a flood of submissions from using up the daily email quota.
  notify: { bucket: "notify", perVisitor: 30, total: 30, windowSeconds: DAY },
} as const satisfies Record<string, Limit>;

// Where the attempt rows are kept.
export interface LimitStore {
  prune: (from: string, to: string) => Promise<void>;
  count: (prefix: string) => Promise<number | null>;
  add: (key: string) => Promise<"added" | "taken" | "failed">;
}

const PREFIX = "limit:";

function stamp(seconds: number): string {
  return String(seconds).padStart(10, "0");
}

// The address is stored only as a salted fingerprint.
async function fingerprint(address: string): Promise<string> {
  const salted = `${process.env["ADMIN_CODE"] ?? ""}:${address}`;
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(salted));
  return [...new Uint8Array(digest.slice(0, 8))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Each attempt takes a numbered row. The key is unique, so parallel requests can't share a slot.
async function takeSlot(
  store: LimitStore,
  prefix: string,
  slot: number,
  max: number,
): Promise<boolean> {
  if (slot >= max) {
    return false;
  }
  const result = await store.add(`${prefix}${String(slot)}`);
  if (result === "taken") {
    return takeSlot(store, prefix, slot + 1, max);
  }
  return result === "added";
}

async function claim(store: LimitStore, prefix: string, max: number): Promise<boolean> {
  const used = await store.count(prefix);
  return used === null ? false : takeSlot(store, prefix, used, max);
}

// True when this visitor may try once more. Any database trouble counts as "no".
export async function allowAttempt(
  store: LimitStore,
  limit: Limit,
  address: string,
  now: number = Date.now(),
): Promise<boolean> {
  try {
    const seconds = Math.floor(now / 1000);
    const end = (Math.floor(seconds / limit.windowSeconds) + 1) * limit.windowSeconds;
    // Rows are keyed by the end of their window, so everything that ended can go.
    await store.prune(PREFIX, `${PREFIX}${stamp(seconds)}`);
    const base = `${PREFIX}${stamp(end)}:${limit.bucket}:`;
    if (!(await claim(store, `${base}${await fingerprint(address)}:`, limit.perVisitor))) {
      return false;
    }
    return await claim(store, `${base}all:`, limit.total);
  } catch {
    return false;
  }
}
