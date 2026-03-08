/**
 * Table names used in Supabase. Must match the schema in supabase/migrations/001_initial_schema.sql
 */
export const SUPABASE_TABLES = {
  user_profiles: 'user_profiles',
  credit_cards: 'credit_cards',
  purchases: 'purchases',
  expenses: 'expenses',
  installment_terms: 'installment_terms',
} as const;
