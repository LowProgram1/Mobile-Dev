# Supabase setup

## 1. Create tables in Supabase

- Open [Supabase Dashboard](https://supabase.com/dashboard) → your project (**cbaehqyxlicqaeceogoi**).
- Go to **SQL Editor** → **New query**.
- Copy the entire contents of **`supabase/migrations/001_initial_schema.sql`** into the editor.
- Click **Run**. This creates `user_profiles`, `credit_cards`, `purchases`, `expenses`, `installment_terms`, and enables read/write for the anon key (dev).
- Then run **`supabase/migrations/002_add_user_role.sql`** to add the `role` column to `user_profiles` (admin/user). New query → paste → Run.

## 2. Configure the app

1. **Copy env file**
   ```bash
   cp .env.example .env
   ```

2. **Get your anon key**
   - Open [Supabase Dashboard](https://supabase.com/dashboard) → your project (**cbaehqyxlicqaeceogoi**).
   - Go to **Settings** → **API**.
   - Copy the **anon public** key.

3. **Edit `.env`**
   - Set `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the anon key you copied.
   - If your project URL is different, set `EXPO_PUBLIC_SUPABASE_URL` too (default is already set).

4. **Restart Expo**
   ```bash
   npx expo start -c
   ```

## 3. How it’s used

- **UseDatabase** loads data from Supabase on app start (e.g. `supabase.from('user_profiles').select('*')` and the other tables). If Supabase is configured and returns data, it replaces the default in-memory data.
- Direct usage: `import { supabase } from './src/lib/supabase';` then `const { data, error } = await supabase.from('expenses').select('*');`
- Table names: `src/lib/supabaseTables.ts` exports `SUPABASE_TABLES` (e.g. `user_profiles`, `credit_cards`, `purchases`, `expenses`, `installment_terms`).
