import { beforeEach, describe, expect, it } from "vitest";

import { allowAttempt } from "@/lib/rate-limit";
import type { LimitStore } from "@/lib/rate-limit";

const rows = new Set<string>();

// An in-memory table with the same unique keys as the real one.
const store: LimitStore = {
  prune: (from, to) => {
    for (const key of rows) {
      if (key >= from && key < to) {
        rows.delete(key);
      }
    }
    return Promise.resolve();
  },
  count: (prefix) => Promise.resolve([...rows].filter((key) => key.startsWith(prefix)).length),
  add: (key) => {
    if (rows.has(key)) {
      return Promise.resolve("taken");
    }
    rows.add(key);
    return Promise.resolve("added");
  },
};

const limit = { bucket: "test", perVisitor: 3, total: 5, windowSeconds: 60 };
const NOW = 1_800_000_000_000;

async function inTurn(addresses: Array<string>, now: number = NOW): Promise<Array<boolean>> {
  const [first, ...rest] = addresses;
  if (first === undefined) {
    return [];
  }
  const result = await allowAttempt(store, limit, first, now);
  return [result, ...(await inTurn(rest, now))];
}

describe("allowAttempt", () => {
  beforeEach(() => {
    rows.clear();
    rows.add("about");
  });

  it("stops a visitor after the allowed number of attempts", async () => {
    expect(await inTurn(["a", "a", "a", "a", "b"])).toStrictEqual([true, true, true, false, true]);
  });

  it("does not let parallel attempts pass the limit", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => allowAttempt(store, limit, "a", NOW)),
    );
    expect(results.filter(Boolean)).toHaveLength(3);
  });

  it("applies the total limit across visitors", async () => {
    const results = await inTurn(["a", "b", "c", "d", "e", "f", "g"]);
    expect(results.filter(Boolean)).toHaveLength(5);
  });

  it("opens again in the next window and keeps other settings", async () => {
    await inTurn(["a", "a", "a", "a"]);
    expect(await inTurn(["a"], NOW + 120_000)).toStrictEqual([true]);
    expect(rows.has("about")).toBe(true);
    expect(rows.size).toBe(3);
  });
});
