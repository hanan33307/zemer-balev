import { appDb } from "@/lib/db.server";
import type { LimitStore } from "@/lib/rate-limit";

const DUPLICATE_KEY = "23505";

// Keeps the attempt rows in the settings table, which only the server can reach.
export const settingsStore: LimitStore = {
  prune: async (from, to) => {
    await appDb().from("site_settings").delete().gte("key", from).lt("key", to);
  },
  count: async (prefix) => {
    const { data, error } = await appDb()
      .from("site_settings")
      .select("key")
      .like("key", `${prefix}%`);
    return error === null ? data.length : null;
  },
  add: async (key) => {
    const { error } = await appDb().from("site_settings").insert({ key, value: "1" });
    if (error === null) {
      return "added";
    }
    return error.code === DUPLICATE_KEY ? "taken" : "failed";
  },
};
