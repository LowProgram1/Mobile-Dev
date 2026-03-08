-- Add role to user_profiles: 'admin' | 'user'. Default 'user'.
alter table public.user_profiles
  add column if not exists role text not null default 'user' check (role in ('admin', 'user'));
