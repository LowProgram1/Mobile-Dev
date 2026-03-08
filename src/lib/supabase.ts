import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://cbaehqyxlicqaeceogoi.supabase.co';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'ysb_publishable_Y-LBAWJ4KeeioqvywUWaNw_9w_jeJH0';

if (!supabaseAnonKey) {
  console.warn(
    'Supabase: EXPO_PUBLIC_SUPABASE_ANON_KEY is not set. Add it to .env to enable Supabase.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
