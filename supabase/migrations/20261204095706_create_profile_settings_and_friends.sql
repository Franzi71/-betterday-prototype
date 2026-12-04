/*
# Create profile and friends storage

1. New Tables
- `profile_settings` stores the single BetterDay profile shown in the prototype.
- `id` identifies the shared profile record and is fixed to 1.
- `name` stores the person's display name.
- `username` stores the person's username.
- `email` stores the optional email address.
- `updated_at` records when profile details were last saved.
- `profile_friends` stores the friends displayed on the Profile screen.
- `id` uniquely identifies each friend.
- `display_name` stores the friend's visible name.
- `username` stores the friend's username.
- `added_at` records when the friend was added.

2. Security
- Row level security is enabled on both new tables.
- The app has no sign-in screen, so anonymous and authenticated app sessions can use these intentionally shared prototype records.
- Separate SELECT, INSERT, UPDATE, and DELETE policies are added for each table.
- Data API privileges are granted for the profile and friend actions used by the app.

3. Seed Data
- A profile for Sandro is created with username `sandro` and an empty email address.
- Nicola, Xavier, and Alice are created as starter friends.

4. Important Notes
- These records are intentionally shared because this prototype has no account system yet.
- The profile table contains one shared row and friend usernames are unique.
*/

CREATE TABLE IF NOT EXISTS public.profile_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name text NOT NULL DEFAULT 'Sandro',
  username text NOT NULL DEFAULT 'sandro',
  email text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profile_friends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  username text NOT NULL UNIQUE,
  added_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profile_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_friends ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profile_settings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profile_friends TO anon, authenticated;

DROP POLICY IF EXISTS "Shared profile can be read" ON public.profile_settings;
CREATE POLICY "Shared profile can be read"
ON public.profile_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Shared profile can be added" ON public.profile_settings;
CREATE POLICY "Shared profile can be added"
ON public.profile_settings FOR INSERT
TO anon, authenticated
WITH CHECK (id = 1);

DROP POLICY IF EXISTS "Shared profile can be updated" ON public.profile_settings;
CREATE POLICY "Shared profile can be updated"
ON public.profile_settings FOR UPDATE
TO anon, authenticated
USING (id = 1)
WITH CHECK (id = 1);

DROP POLICY IF EXISTS "Shared profile can be removed" ON public.profile_settings;
CREATE POLICY "Shared profile can be removed"
ON public.profile_settings FOR DELETE
TO anon, authenticated
USING (id = 1);

DROP POLICY IF EXISTS "Shared friends can be read" ON public.profile_friends;
CREATE POLICY "Shared friends can be read"
ON public.profile_friends FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Shared friends can be added" ON public.profile_friends;
CREATE POLICY "Shared friends can be added"
ON public.profile_friends FOR INSERT
TO anon, authenticated
WITH CHECK (display_name <> '' AND username <> '');

DROP POLICY IF EXISTS "Shared friends can be updated" ON public.profile_friends;
CREATE POLICY "Shared friends can be updated"
ON public.profile_friends FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (display_name <> '' AND username <> '');

DROP POLICY IF EXISTS "Shared friends can be removed" ON public.profile_friends;
CREATE POLICY "Shared friends can be removed"
ON public.profile_friends FOR DELETE
TO anon, authenticated
USING (true);

INSERT INTO public.profile_settings (id, name, username, email)
VALUES (1, 'Sandro', 'sandro', '')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profile_friends (display_name, username)
VALUES
  ('Nicola', 'nicola'),
  ('Xavier', 'xavier'),
  ('Alice', 'alice')
ON CONFLICT (username) DO NOTHING;