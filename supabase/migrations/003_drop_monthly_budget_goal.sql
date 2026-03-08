-- Optional: drop monthly_budget_goal if you already ran 001 with it and want to remove it
alter table public.user_profiles drop column if exists monthly_budget_goal;
