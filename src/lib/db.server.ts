import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

export type MessageRow = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  kind: string | null;
  body: string;
  handled: boolean;
  created_at: string;
};

export type EventRow = {
  id: string;
  title: string;
  kicker: string | null;
  description: string | null;
  starts: string;
  date_label: string | null;
  time_label: string | null;
  doors: string | null;
  venue: string | null;
  address: string | null;
  city: string | null;
  price: string | null;
  lineup: string | null;
  note: string | null;
  published: boolean;
  created_at: string;
};

export type VideoRow = {
  id: string;
  title: string;
  youtube_id: string;
  sort_order: number;
  published: boolean;
  created_at: string;
};

export type SettingRow = {
  key: string;
  value: string;
};

export type TestimonialRow = {
  id: string;
  name: string;
  role: string | null;
  quote: string;
  approved: boolean;
  created_at: string;
};

export type TestimonialInsert = {
  id?: string;
  name: string;
  role?: string | null;
  quote: string;
  approved?: boolean;
  created_at?: string;
};

export type SubscriberRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  created_at: string;
};

export type SubscriberInsert = {
  id?: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  created_at?: string;
};

export type MessageInsert = {
  id?: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  kind?: string | null;
  body: string;
  handled?: boolean;
  created_at?: string;
};

export type EventInsert = {
  id?: string;
  title: string;
  kicker?: string | null;
  description?: string | null;
  starts: string;
  date_label?: string | null;
  time_label?: string | null;
  doors?: string | null;
  venue?: string | null;
  address?: string | null;
  city?: string | null;
  price?: string | null;
  lineup?: string | null;
  note?: string | null;
  published?: boolean;
  created_at?: string;
};

export type VideoInsert = {
  id?: string;
  title: string;
  youtube_id: string;
  sort_order?: number;
  published?: boolean;
  created_at?: string;
};

export type AppDatabase = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      site_messages: {
        Row: MessageRow;
        ComputedFields: never;
        Insert: MessageInsert;
        Update: Partial<MessageInsert>;
        Relationships: [];
      };
      site_events: {
        Row: EventRow;
        ComputedFields: never;
        Insert: EventInsert;
        Update: Partial<EventInsert>;
        Relationships: [];
      };
      site_videos: {
        Row: VideoRow;
        ComputedFields: never;
        Insert: VideoInsert;
        Update: Partial<VideoInsert>;
        Relationships: [];
      };
      site_settings: {
        Row: SettingRow;
        ComputedFields: never;
        Insert: SettingRow;
        Update: Partial<SettingRow>;
        Relationships: [];
      };
      site_testimonials: {
        Row: TestimonialRow;
        ComputedFields: never;
        Insert: TestimonialInsert;
        Update: Partial<TestimonialInsert>;
        Relationships: [];
      };
      update_subscribers: {
        Row: SubscriberRow;
        ComputedFields: never;
        Insert: SubscriberInsert;
        Update: Partial<SubscriberInsert>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type AppClient = SupabaseClient<AppDatabase>;

let cached: AppClient | null = null;

export function appDb(): AppClient {
  if (cached !== null) {
    return cached;
  }
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (url === undefined || key === undefined || url.length === 0 || key.length === 0) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  const opaqueKey = key.startsWith("sb_publishable_") || key.startsWith("sb_secret_");
  cached = createClient<AppDatabase>(url, key, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (opaqueKey && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}
