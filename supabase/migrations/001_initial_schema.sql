-- CC Tracker: initial schema for Supabase
-- Run this in Supabase Dashboard → SQL Editor → New query → paste → Run

-- Enable UUID extension (usually already on)
create extension if not exists "uuid-ossp";

-- User profiles (matches IUserProfile)
create table if not exists public.user_profiles (
  id uuid primary key default uuid_generate_v4(),
  display_name text not null,
  email text not null,
  base_currency text not null default 'PHP',
  created_at timestamptz default now()
);

-- Credit cards (matches ICreditCard)
create table if not exists public.credit_cards (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.user_profiles(id) on delete set null,
  card_name text not null,
  card_number text,
  last_four text not null,
  credit_limit numeric not null default 0,
  closing_day int not null default 1,
  due_day int not null default 1,
  color_theme text not null default '#1f2937',
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- Purchases (matches IPurchase)
create table if not exists public.purchases (
  id uuid primary key default uuid_generate_v4(),
  card_id uuid not null references public.credit_cards(id) on delete cascade,
  description text not null,
  amount numeric not null default 0,
  category text not null default 'Uncategorized',
  purchase_date date not null,
  type text not null check (type in ('full_payment', 'cash_installment')),
  total_installments int not null default 1,
  current_installment int not null default 1,
  interest_rate numeric not null default 0,
  assigned_user_id uuid references public.user_profiles(id) on delete set null,
  installment_duration int,
  created_at timestamptz default now()
);

-- Expenses (matches IExpense)
create table if not exists public.expenses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.user_profiles(id) on delete set null,
  card_id uuid not null references public.credit_cards(id) on delete cascade,
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  merchant_name text not null,
  amount_paid numeric not null default 0,
  payment_date date not null,
  is_installment boolean not null default false,
  installment_number int not null default 1,
  total_installments int not null default 1,
  created_at timestamptz default now()
);

-- Installment terms (matches IInstallmentTerm)
create table if not exists public.installment_terms (
  id uuid primary key default uuid_generate_v4(),
  label text not null,
  value int not null,
  created_at timestamptz default now()
);

-- Optional: seed default installment terms (safe to run multiple times)
insert into public.installment_terms (label, value)
select * from (values
  ('3 Months', 3),
  ('6 Months', 6),
  ('9 Months', 9),
  ('12 Months', 12),
  ('18 Months', 18),
  ('24 Months', 24)
) as v(label, value)
where not exists (select 1 from public.installment_terms limit 1);

-- Allow anon/authenticated to read and write (for development; tighten with RLS later)
alter table public.user_profiles enable row level security;
alter table public.credit_cards enable row level security;
alter table public.purchases enable row level security;
alter table public.expenses enable row level security;
alter table public.installment_terms enable row level security;

create policy "Allow all for anon (dev)" on public.user_profiles for all using (true) with check (true);
create policy "Allow all for anon (dev)" on public.credit_cards for all using (true) with check (true);
create policy "Allow all for anon (dev)" on public.purchases for all using (true) with check (true);
create policy "Allow all for anon (dev)" on public.expenses for all using (true) with check (true);
create policy "Allow all for anon (dev)" on public.installment_terms for all using (true) with check (true);
