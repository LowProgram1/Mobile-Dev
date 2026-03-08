import { supabase } from './supabase';
import { SUPABASE_TABLES } from './supabaseTables';
import type { IUserProfile } from '../Interfaces/IUserProfile';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IPurchase } from '../Interfaces/IPurchase';
import type { IExpense } from '../Interfaces/IExpense';
import type { IInstallmentTerm } from '../Interfaces/IInstallmentTerm';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(s: string): boolean {
  return UUID_REGEX.test(s);
}

/** Generate a UUID v4 for Supabase primary keys */
export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return (crypto as { randomUUID: () => string }).randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function insertUser(user: IUserProfile): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.from(SUPABASE_TABLES.user_profiles).insert({
      id: user.id,
      display_name: user.display_name,
      email: user.email,
      base_currency: user.base_currency ?? 'PHP',
      role: user.role ?? 'user',
    });
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

export async function updateUserInSupabase(
  id: string,
  updates: Partial<Omit<IUserProfile, 'id'>>
): Promise<{ error: Error | null }> {
  try {
    const row: Record<string, unknown> = {};
    if (updates.display_name !== undefined) row.display_name = updates.display_name;
    if (updates.email !== undefined) row.email = updates.email;
    if (updates.base_currency !== undefined) row.base_currency = updates.base_currency;
    if (updates.role !== undefined) row.role = updates.role;
    if (Object.keys(row).length === 0) return { error: null };
    const { error } = await supabase
      .from(SUPABASE_TABLES.user_profiles)
      .update(row)
      .eq('id', id);
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

export async function deleteUserInSupabase(id: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from(SUPABASE_TABLES.user_profiles)
      .delete()
      .eq('id', id);
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

// --- Cards ---
export async function insertCard(card: ICreditCard): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.from(SUPABASE_TABLES.credit_cards).insert({
      id: card.id,
      user_id: card.user_id || null,
      card_name: card.card_name,
      card_number: card.card_number ?? null,
      last_four: card.last_four,
      credit_limit: card.credit_limit ?? 0,
      closing_day: card.closing_day ?? 1,
      due_day: card.due_day ?? 1,
      color_theme: card.color_theme ?? '#1f2937',
      is_active: card.is_active ?? true,
    });
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

export async function updateCardInSupabase(
  id: string,
  updates: Partial<Omit<ICreditCard, 'id'>>
): Promise<{ error: Error | null }> {
  try {
    const row: Record<string, unknown> = {};
    if (updates.user_id !== undefined) row.user_id = updates.user_id || null;
    if (updates.card_name !== undefined) row.card_name = updates.card_name;
    if (updates.card_number !== undefined) row.card_number = updates.card_number ?? null;
    if (updates.last_four !== undefined) row.last_four = updates.last_four;
    if (updates.credit_limit !== undefined) row.credit_limit = updates.credit_limit;
    if (updates.closing_day !== undefined) row.closing_day = updates.closing_day;
    if (updates.due_day !== undefined) row.due_day = updates.due_day;
    if (updates.color_theme !== undefined) row.color_theme = updates.color_theme;
    if (updates.is_active !== undefined) row.is_active = updates.is_active;
    if (Object.keys(row).length === 0) return { error: null };
    const { error } = await supabase
      .from(SUPABASE_TABLES.credit_cards)
      .update(row)
      .eq('id', id);
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

export async function deleteCardInSupabase(id: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from(SUPABASE_TABLES.credit_cards)
      .delete()
      .eq('id', id);
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

// --- Purchases ---
export async function insertPurchase(purchase: IPurchase): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.from(SUPABASE_TABLES.purchases).insert({
      id: purchase.id,
      card_id: purchase.card_id,
      description: purchase.description,
      amount: purchase.amount ?? 0,
      category: purchase.category ?? 'Uncategorized',
      purchase_date: purchase.purchase_date,
      type: purchase.type,
      total_installments: purchase.total_installments ?? 1,
      current_installment: purchase.current_installment ?? 1,
      interest_rate: purchase.interest_rate ?? 0,
      assigned_user_id: purchase.assigned_user_id ?? null,
      installment_duration: purchase.installment_duration ?? null,
    });
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

// --- Expenses ---
export async function insertExpense(expense: IExpense): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.from(SUPABASE_TABLES.expenses).insert({
      id: expense.id,
      user_id: expense.user_id ?? null,
      card_id: expense.card_id,
      purchase_id: expense.purchase_id,
      merchant_name: expense.merchant_name,
      amount_paid: expense.amount_paid ?? 0,
      payment_date: expense.payment_date,
      is_installment: expense.is_installment ?? false,
      installment_number: expense.installment_number ?? 1,
      total_installments: expense.total_installments ?? 1,
    });
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

export async function updateExpenseInSupabase(
  id: string,
  updates: Partial<Omit<IExpense, 'id'>>
): Promise<{ error: Error | null }> {
  try {
    const row: Record<string, unknown> = {};
    if (updates.user_id !== undefined) row.user_id = updates.user_id ?? null;
    if (updates.card_id !== undefined) row.card_id = updates.card_id;
    if (updates.purchase_id !== undefined) row.purchase_id = updates.purchase_id;
    if (updates.merchant_name !== undefined) row.merchant_name = updates.merchant_name;
    if (updates.amount_paid !== undefined) row.amount_paid = updates.amount_paid;
    if (updates.payment_date !== undefined) row.payment_date = updates.payment_date;
    if (updates.is_installment !== undefined) row.is_installment = updates.is_installment;
    if (updates.installment_number !== undefined) row.installment_number = updates.installment_number;
    if (updates.total_installments !== undefined) row.total_installments = updates.total_installments;
    if (Object.keys(row).length === 0) return { error: null };
    const { error } = await supabase
      .from(SUPABASE_TABLES.expenses)
      .update(row)
      .eq('id', id);
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

export async function deleteExpenseInSupabase(id: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from(SUPABASE_TABLES.expenses)
      .delete()
      .eq('id', id);
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

// --- Installment terms ---
export async function insertInstallmentTerm(
  term: IInstallmentTerm
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.from(SUPABASE_TABLES.installment_terms).insert({
      id: term.id,
      label: term.label,
      value: term.value,
    });
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}

export async function deleteInstallmentTermInSupabase(id: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from(SUPABASE_TABLES.installment_terms)
      .delete()
      .eq('id', id);
    return { error: error ? new Error(error.message) : null };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error(String(e)) };
  }
}
