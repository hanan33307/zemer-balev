CREATE TABLE public.update_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  phone text NOT NULL CHECK (phone ~ '^[0-9+\- ]{9,15}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.update_subscribers TO anon, authenticated;
GRANT ALL ON public.update_subscribers TO service_role;
ALTER TABLE public.update_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can sign up for updates" ON public.update_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);