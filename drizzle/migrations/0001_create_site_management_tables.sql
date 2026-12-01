CREATE TABLE public.site_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  phone text NOT NULL CHECK (phone ~ '^[0-9+\- ]{9,15}$'),
  email text CHECK (char_length(email) <= 150),
  kind text CHECK (char_length(kind) <= 60),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON TABLE public.site_messages TO service_role;
REVOKE ALL ON TABLE public.site_messages FROM PUBLIC, anon, authenticated;
ALTER TABLE public.site_messages ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.site_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) <= 160),
  kicker text,
  description text,
  starts timestamptz NOT NULL,
  date_label text,
  time_label text,
  doors text,
  venue text,
  address text,
  city text,
  price text,
  lineup text,
  note text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON TABLE public.site_events TO service_role;
REVOKE ALL ON TABLE public.site_events FROM PUBLIC, anon, authenticated;
ALTER TABLE public.site_events ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.site_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) <= 160),
  youtube_id text NOT NULL CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  sort_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON TABLE public.site_videos TO service_role;
REVOKE ALL ON TABLE public.site_videos FROM PUBLIC, anon, authenticated;
ALTER TABLE public.site_videos ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value text NOT NULL
);
GRANT ALL ON TABLE public.site_settings TO service_role;
REVOKE ALL ON TABLE public.site_settings FROM PUBLIC, anon, authenticated;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;