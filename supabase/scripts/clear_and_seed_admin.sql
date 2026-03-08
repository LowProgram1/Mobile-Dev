-- Clear all user profiles and insert one admin account
-- Run in Supabase Dashboard → SQL Editor → New query → paste → Run
--
-- IMPORTANT: The admin profile must use the same UUID as a user in Authentication.
-- 1. In Supabase Dashboard go to Authentication → Users.
-- 2. Create a user (or use an existing one) and copy their UUID (e.g. a1b2c3d4-...).
-- 3. Replace the placeholder below with that UUID, and set the email/display_name to match.

-- Step 1: Clear all user profiles (related rows in credit_cards/expenses will have user_id set to null per FK)
DELETE FROM public.user_profiles;

-- Step 2: Insert one admin profile
-- Replace 'YOUR-AUTH-USER-UUID-HERE' with the actual UUID from Authentication → Users
INSERT INTO public.user_profiles (id, display_name, email, base_currency, role)
VALUES (
  'YOUR-AUTH-USER-UUID-HERE'::uuid,
  'Admin',
  'admin@example.com',
  'PHP',
  'admin'
);

-- To get an existing auth user's UUID you can run (in a separate query, after creating a user in the app or Dashboard):
-- SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 5;

-- ---------------------------------------------------------------------------
-- ALTERNATIVE: Clear and make the *latest* auth user an admin (no UUID copy)
-- Run this instead of the INSERT above if you prefer. Create the user in the
-- app (sign up) or in Authentication → Users first, then run the block below.
-- ---------------------------------------------------------------------------
/*
DELETE FROM public.user_profiles;

INSERT INTO public.user_profiles (id, display_name, email, base_currency, role)
SELECT
  id,
  COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', split_part(email, '@', 1), 'Admin'),
  email,
  'PHP',
  'admin'
FROM auth.users
ORDER BY created_at DESC
LIMIT 1;
*/
