import { describe, expect, it } from "vitest";

import { fromRow, pastEvents } from "@/lib/events";
import { newPhotoId, parseGallery, photoUploadSchema, pictureBytes } from "@/lib/gallery";

function event(id: string, starts: string): ReturnType<typeof fromRow> {
  return fromRow({
    id,
    title: id,
    kicker: "",
    description: "",
    starts,
    date_label: "",
    time_label: "",
    doors: "",
    venue: "",
    address: "",
    city: "",
    price: "",
    lineup: "",
    note: "",
  });
}

describe("photo gallery", () => {
  it("reads back the bytes of a stored picture", () => {
    const picture = pictureBytes("data:image/png;base64,AQID");
    expect(picture?.type).toBe("image/png");
    expect([...(picture?.bytes ?? [])]).toStrictEqual([1, 2, 3]);
    expect(pictureBytes("https://example.com/a.png")).toBeNull();
  });

  it("makes names that the photo address accepts", () => {
    const id = newPhotoId();
    expect(id).toMatch(/^[a-z0-9]{6,40}$/u);
    const upload = { id, caption: "", picture: "data:image/jpeg;base64,AQID" };
    expect(photoUploadSchema.safeParse(upload).success).toBe(true);
    expect(photoUploadSchema.safeParse({ ...upload, id: "../x" }).success).toBe(false);
  });

  it("treats a broken list as empty", () => {
    expect(parseGallery("{oops")).toStrictEqual([]);
    expect(parseGallery(null)).toStrictEqual([]);
  });
});

describe("past events", () => {
  it("lists only events that already happened, newest first", () => {
    const now = new Date("2026-12-07T12:00:00.000Z");
    const list = pastEvents(
      [
        event("old", "2025-01-01T18:00:00.000Z"),
        event("soon", "2026-12-20T18:00:00.000Z"),
        event("recent", "2026-11-01T18:00:00.000Z"),
      ],
      now,
    );
    expect(list.map((item) => item.id)).toStrictEqual(["recent", "old"]);
  });
});
