/*
# Create daily goal settings storage

1. New Tables
- `daily_goal_settings` stores the BetterDay daily challenge target.
- `id` is the single shared settings record identifier and is fixed to 1.
- `target` stores the number of challenges in the daily goal and must be from 1 through 20.
- `updated_at` records when the target was last changed.

2. Security
- Row level security is enabled on `daily_goal_settings`.
- The app has no sign-in screen, so anonymous and authenticated app sessions can use the shared setting.
- Separate SELECT, INSERT, UPDATE, and DELETE policies are added.
- Data API privileges are granted only for the CRUD operations used by the app.

3. Seed Data
- One settings record is created with a target of 5 challenges, matching the current prototype.

4. Important Notes
- The table intentionally contains one shared row because this prototype has no account system.
- The target is constrained to a positive value from 1 through 20.
*/

CREATE TABLE IF NOT EXISTS public.daily_goal_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  target integer NOT NULL DEFAULT 5 CHECK (target BETWEEN 1 AND 20),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.daily_goal_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_goal_settings TO anon, authenticated;

DROP POLICY IF EXISTS "Shared daily goal can be read" ON public.daily_goal_settings;
CREATE POLICY "Shared daily goal can be read"
ON public.daily_goal_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Shared daily goal can be added" ON public.daily_goal_settings;
CREATE POLICY "Shared daily goal can be added"
ON public.daily_goal_settings FOR INSERT
TO anon, authenticated
WITH CHECK (id = 1 AND target BETWEEN 1 AND 20);

DROP POLICY IF EXISTS "Shared daily goal can be updated" ON public.daily_goal_settings;
CREATE POLICY "Shared daily goal can be updated"
ON public.daily_goal_settings FOR UPDATE
TO anon, authenticated
USING (id = 1)
WITH CHECK (id = 1 AND target BETWEEN 1 AND 20);

DROP POLICY IF EXISTS "Shared daily goal can be removed" ON public.daily_goal_settings;
CREATE POLICY "Shared daily goal can be removed"
ON public.daily_goal_settings FOR DELETE
TO anon, authenticated
USING (id = 1);

INSERT INTO public.daily_goal_settings (id, target)
VALUES (1, 5)
ON CONFLICT (id) DO NOTHING;