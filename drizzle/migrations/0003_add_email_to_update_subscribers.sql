ALTER TABLE public.update_subscribers ADD COLUMN IF NOT EXISTS email text;

ALTER TABLE public.update_subscribers
  ADD CONSTRAINT update_subscribers_email_max_length
  CHECK (email IS NULL OR char_length(email) <= 150);

ALTER TABLE public.update_subscribers ALTER COLUMN phone DROP NOT NULL;

GRANT ALL ON public.update_subscribers TO service_role;