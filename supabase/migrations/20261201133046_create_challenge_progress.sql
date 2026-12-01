/*
# Create challenge progress storage

1. New Tables
- `challenge_progress` stores the shared BetterDay challenge state.
- `id` uniquely identifies each saved challenge record.
- `challenge_key` identifies the challenge in the daily catalog.
- `title` stores the displayed challenge name.
- `points` stores the challenge value.
- `status` is either `active` or `finished`.
- `added_at` records when the challenge was added.
- `finished_at` records when an active challenge was completed.

2. Security
- Row level security is enabled on `challenge_progress`.
- The app has no sign-in screen, so anonymous and authenticated app sessions can use the intentionally shared challenge board.
- Separate SELECT, INSERT, UPDATE, and DELETE policies are added.
- Data API privileges are granted only for the CRUD operations used by the app.

3. Seed Data
- The existing sample active challenge and two existing finished challenges are inserted once so the current prototype starts with the same visible content.

4. Important Notes
- Challenge records are never recreated when their status changes; completion updates the existing record.
- The unique challenge key prevents duplicate active or finished records for the same catalog challenge.
*/

CREATE TABLE IF NOT EXISTS public.challenge_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_key text NOT NULL UNIQUE,
  title text NOT NULL,
  points integer NOT NULL DEFAULT 0 CHECK (points > 0),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'finished')),
  added_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

ALTER TABLE public.challenge_progress ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.challenge_progress TO anon, authenticated;

DROP POLICY IF EXISTS "Shared challenge progress can be read" ON public.challenge_progress;
CREATE POLICY "Shared challenge progress can be read"
ON public.challenge_progress FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Shared challenge progress can be added" ON public.challenge_progress;
CREATE POLICY "Shared challenge progress can be added"
ON public.challenge_progress FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Shared challenge progress can be updated" ON public.challenge_progress;
CREATE POLICY "Shared challenge progress can be updated"
ON public.challenge_progress FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Shared challenge progress can be removed" ON public.challenge_progress;
CREATE POLICY "Shared challenge progress can be removed"
ON public.challenge_progress FOR DELETE
TO anon, authenticated
USING (true);

INSERT INTO public.challenge_progress (challenge_key, title, points, status)
VALUES
  ('plant-based-meal', 'Plant based meal', 1, 'active'),
  ('screen-break', 'Screen break', 1, 'finished'),
  ('walk-30-minutes', 'Walk 30 minutes', 2, 'finished')
ON CONFLICT (challenge_key) DO NOTHING;