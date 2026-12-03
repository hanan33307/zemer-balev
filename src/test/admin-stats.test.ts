import { describe, expect, it } from "vitest";

import { countSince, daysUntil, topSongs, weeklyCounts } from "@/lib/admin-stats";
import type { Dated } from "@/lib/admin-stats";

const NOW = new Date("2026-12-03T12:00:00Z").getTime();

function ago(days: number): Dated {
  return { created_at: new Date(NOW - days * 24 * 60 * 60 * 1000).toISOString() };
}

describe("admin figures", () => {
  it("sorts rows into seven day stretches, newest last", () => {
    const counts = weeklyCounts([ago(0), ago(6), ago(7), ago(20), ago(90)], 3, NOW);
    expect(counts.map((week) => week.count)).toStrictEqual([1, 1, 2]);
  });

  it("counts recent rows", () => {
    expect(countSince([ago(1), ago(6), ago(8)], 7, NOW)).toBe(2);
  });

  it("ranks the songs asked for most", () => {
    expect(topSongs(["ניגון", "אנא  בכח", "אנא בכח", " "], 2)).toStrictEqual([
      { song: "אנא בכח", count: 2 },
      { song: "ניגון", count: 1 },
    ]);
  });

  it("counts calendar days to an event", () => {
    expect(daysUntil("2026-12-12T18:30:00Z", NOW)).toBe(9);
  });
});
