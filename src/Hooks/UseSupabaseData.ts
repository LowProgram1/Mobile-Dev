import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { SUPABASE_TABLES } from '../lib/supabaseTables';
import type { IUserProfile } from '../Interfaces/IUserProfile';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IPurchase } from '../Interfaces/IPurchase';
import type { IExpense } from '../Interfaces/IExpense';
import type { IInstallmentTerm } from '../Interfaces/IInstallmentTerm';

/** Map DB row (snake_case) to app type; ids are UUID strings from Supabase */
function mapUser(row: Record<string, unknown>): IUserProfile {
  const role = row.role === 'admin' ? 'admin' : 'user';
  return {
    id: String(row.id),
    display_name: String(row.display_name),
    email: String(row.email),
    base_currency: String(row.base_currency ?? 'PHP'),
    role,
  };
}

function mapCard(row: Record<string, unknown>): ICreditCard {
  return {
    id: String(row.id),
    user_id: row.user_id != null ? String(row.user_id) : undefined,
    card_name: String(row.card_name),
    card_number: row.card_number != null ? String(row.card_number) : undefined,
    last_four: String(row.last_four),
    credit_limit: Number(row.credit_limit ?? 0),
    closing_day: Number(row.closing_day ?? 1),
    due_day: Number(row.due_day ?? 1),
    color_theme: String(row.color_theme ?? '#1f2937'),
    is_active: Boolean(row.is_active ?? true),
  };
}

function mapPurchase(row: Record<string, unknown>): IPurchase {
  return {
    id: String(row.id),
    card_id: String(row.card_id),
    description: String(row.description),
    amount: Number(row.amount ?? 0),
    category: String(row.category ?? 'Uncategorized'),
    purchase_date: String(row.purchase_date),
    type: row.type as IPurchase['type'],
    total_installments: Number(row.total_installments ?? 1),
    current_installment: Number(row.current_installment ?? 1),
    interest_rate: Number(row.interest_rate ?? 0),
    assigned_user_id: row.assigned_user_id != null ? String(row.assigned_user_id) : undefined,
    installment_duration: row.installment_duration != null ? Number(row.installment_duration) : undefined,
  };
}

function mapExpense(row: Record<string, unknown>): IExpense {
  return {
    id: String(row.id),
    user_id: row.user_id != null ? String(row.user_id) : undefined,
    card_id: String(row.card_id),
    purchase_id: String(row.purchase_id),
    merchant_name: String(row.merchant_name),
    amount_paid: Number(row.amount_paid ?? 0),
    payment_date: String(row.payment_date),
    is_installment: Boolean(row.is_installment ?? false),
    installment_number: Number(row.installment_number ?? 1),
    total_installments: Number(row.total_installments ?? 1),
  };
}

function mapInstallmentTerm(row: Record<string, unknown>): IInstallmentTerm {
  return {
    id: String(row.id),
    label: String(row.label),
    value: Number(row.value),
  };
}

export type SupabaseData = {
  users: IUserProfile[];
  cards: ICreditCard[];
  purchases: IPurchase[];
  expenses: IExpense[];
  installmentTerms: IInstallmentTerm[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
};

/**
 * Fetches all CC Tracker tables from Supabase.
 * Use this to load data from Supabase; combine with UseDatabase for writes or full CRUD later.
 */
export function UseSupabaseData(): SupabaseData {
  const [users, setUsers] = useState<IUserProfile[]>([]);
  const [cards, setCards] = useState<ICreditCard[]>([]);
  const [purchases, setPurchases] = useState<IPurchase[]>([]);
  const [expenses, setExpenses] = useState<IExpense[]>([]);
  const [installmentTerms, setInstallmentTerms] = useState<IInstallmentTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [u, c, p, e, t] = await Promise.all([
        supabase.from(SUPABASE_TABLES.user_profiles).select('*'),
        supabase.from(SUPABASE_TABLES.credit_cards).select('*'),
        supabase.from(SUPABASE_TABLES.purchases).select('*'),
        supabase.from(SUPABASE_TABLES.expenses).select('*'),
        supabase.from(SUPABASE_TABLES.installment_terms).select('*'),
      ]);

      if (u.error) throw u.error;
      if (c.error) throw c.error;
      if (p.error) throw p.error;
      if (e.error) throw e.error;
      if (t.error) throw t.error;

      setUsers((u.data ?? []).map(mapUser));
      setCards((c.data ?? []).map(mapCard));
      setPurchases((p.data ?? []).map(mapPurchase));
      setExpenses((e.data ?? []).map(mapExpense));
      setInstallmentTerms((t.data ?? []).map(mapInstallmentTerm));
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    users,
    cards,
    purchases,
    expenses,
    installmentTerms,
    loading,
    error,
    refetch: fetchAll,
  };
}
