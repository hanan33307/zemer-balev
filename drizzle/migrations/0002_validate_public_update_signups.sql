ALTER POLICY "Anyone can sign up for updates"
ON public.update_subscribers
TO anon, authenticated
WITH CHECK (
  char_length(name) BETWEEN 1 AND 100
  AND phone ~ '^[0-9+\- ]{9,15}$'
);