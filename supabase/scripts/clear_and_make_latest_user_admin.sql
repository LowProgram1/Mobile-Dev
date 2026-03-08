-- Clear all user profiles and make the most recently created auth user an admin
-- Run in Supabase Dashboard → SQL Editor
-- Use this after signing up once in the app (or creating a user in Authentication → Users)

DELETE FROM public.user_profiles;

INSERT INTO public.user_profiles (id, display_name, email, base_currency, role)
SELECT
  id,
  COALESCE(
    raw_user_meta_data->>'full_name',
    raw_user_meta_data->>'name',
    split_part(email, '@', 1),
    'Admin'
  ),
  email,
  'PHP',
  'admin'
FROM auth.users
ORDER BY created_at DESC
LIMIT 1;
