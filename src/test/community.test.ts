import { describe, expect, it } from "vitest";

import {
  cleanName,
  communityInputSchema,
  DEFAULT_COMMUNITY,
  inviteHash,
  inviteLine,
  parseCommunity,
  parseInvite,
  shownCount,
  stageEnergy,
  voteIsOpen,
} from "@/lib/community";

const VOTE = {
  ...DEFAULT_COMMUNITY.vote,
  on: true,
  round: "round01",
  options: [
    { id: "aaaaaa1", label: "ניגון א" },
    { id: "aaaaaa2", label: "ניגון ב" },
  ],
};

describe("personal invitation", () => {
  it("fits one or several people on each side", () => {
    const one = { from: "משה", fromMany: false, to: "שימי", toMany: false };
    expect(inviteLine(one)).toBe("שימי, משה מזמין אותך");
    expect(inviteLine({ ...one, to: "חברים", toMany: true })).toBe("חברים, משה מזמין אתכם");
    expect(inviteLine({ ...one, from: "משה ויענקי", fromMany: true })).toBe(
      "שימי, משה ויענקי מזמינים אותך",
    );
    expect(inviteLine({ from: "משה ויענקי", fromMany: true, to: "", toMany: true })).toBe(
      "משה ויענקי מזמינים אתכם",
    );
  });

  it("survives the trip through the link", () => {
    const invite = { from: "הרב משה & יענק'לה", fromMany: true, to: "בני החבורה", toMany: false };
    expect(parseInvite(inviteHash(invite))).toStrictEqual(invite);
    expect(parseInvite("#subscribe")).toBeNull();
    expect(parseInvite("#from=")).toBeNull();
  });

  it("does not carry addresses or code", () => {
    expect(cleanName("  <b>משה</b>  https://a.example/x ")).toBe("bמשהb httpsaexamplex");
  });
});

describe("numbers and the vote", () => {
  it("shows a number only from the chosen minimum", () => {
    expect(shownCount(9, 10)).toBeNull();
    expect(shownCount(10, 10)).toBe(10);
  });

  it("opens the vote only between the chosen days in Israel", () => {
    const vote = { ...VOTE, from: "2027-01-01", until: "2027-01-10" };
    expect(voteIsOpen(vote, new Date("2026-12-31T21:30:00.000Z"))).toBe(false);
    expect(voteIsOpen(vote, new Date("2026-12-31T22:30:00.000Z"))).toBe(true);
    expect(voteIsOpen(vote, new Date("2027-01-10T22:30:00.000Z"))).toBe(false);
    expect(voteIsOpen({ ...VOTE, on: false }, new Date())).toBe(false);
  });

  it("checks what the admin sends", () => {
    const good = { ...DEFAULT_COMMUNITY, vote: VOTE };
    expect(communityInputSchema.safeParse(good).success).toBe(true);
    const single = { ...good, vote: { ...VOTE, options: VOTE.options.slice(0, 1) } };
    expect(communityInputSchema.safeParse(single).success).toBe(false);
    const empty = { ...good, coming: { on: true, min: Number.NaN } };
    expect(communityInputSchema.safeParse(empty).success).toBe(false);
    expect(parseCommunity("{oops")).toStrictEqual(DEFAULT_COMMUNITY);
  });
});

describe("stage energy", () => {
  it("grows as the event gets nearer", () => {
    const starts = new Date("2027-01-14T18:30:00.000Z");
    const at = (day: string): number => stageEnergy(starts, new Date(`${day}T10:00:00.000Z`));
    expect(
      ["2026-12-25", "2027-01-03", "2027-01-09", "2027-01-13", "2027-01-14"].map((day) => at(day)),
    ).toEqual([0, 1, 2, 3, 4]);
    expect(at("2027-01-20")).toBe(0);
  });
});
