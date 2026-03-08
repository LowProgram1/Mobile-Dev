import { useState, useCallback, useEffect } from 'react';
import type { IUserProfile } from '../Interfaces/IUserProfile';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IPurchase } from '../Interfaces/IPurchase';
import type { IExpense } from '../Interfaces/IExpense';
import type { IInstallmentTerm } from '../Interfaces/IInstallmentTerm';
import { useAuth } from '../Contexts/AuthContext';
import { fetchSupabaseData } from '../lib/supabaseData';
import {
  generateUuid,
  isValidUuid,
  insertUser,
  updateUserInSupabase,
  deleteUserInSupabase,
  insertCard,
  updateCardInSupabase,
  deleteCardInSupabase,
  insertPurchase,
  insertExpense,
  updateExpenseInSupabase,
  deleteExpenseInSupabase,
  insertInstallmentTerm,
  deleteInstallmentTermInSupabase,
} from '../lib/supabaseMutations';

const DEFAULT_TERMS: IInstallmentTerm[] = [3, 6, 9, 12, 18, 24].map(
  (value, i) => ({
    id: `term-${value}`,
    label: `${value} Months`,
    value,
  })
);

/**
 * Local state + Supabase sync for app data.
 */
export function UseDatabase() {
  const { profile, refreshProfile } = useAuth();
  const [users, setUsers] = useState<IUserProfile[]>([]);
  const [cards, setCards] = useState<ICreditCard[]>([]);
  const [purchases, setPurchases] = useState<IPurchase[]>([]);
  const [expenses, setExpenses] = useState<IExpense[]>([]);
  const [installmentTerms, setInstallmentTermsState] = useState<IInstallmentTerm[]>(
    DEFAULT_TERMS
  );
  /** Track which card+month are marked as paid (admin). */
  const [paidMonths, setPaidMonths] = useState<{ card_id: string; year: number; month: number }[]>([]);

  const isMonthPaid = useCallback(
    (cardId: string, year: number, month: number) =>
      paidMonths.some(
        (p) => p.card_id === cardId && p.year === year && p.month === month
      ),
    [paidMonths]
  );

  const setMonthPaid = useCallback(
    (cardId: string, year: number, month: number, paid: boolean) => {
      setPaidMonths((prev) => {
        const filtered = prev.filter(
          (p) => !(p.card_id === cardId && p.year === year && p.month === month)
        );
        return paid ? [...filtered, { card_id: cardId, year, month }] : filtered;
      });
    },
    []
  );

  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);

  // Hydrate from Supabase on mount when configured (EXPO_PUBLIC_SUPABASE_ANON_KEY set)
  useEffect(() => {
    let cancelled = false;
    fetchSupabaseData()
      .then((data) => {
        if (cancelled) return;
        if (data) {
          setSupabaseConnected(true);
          setUsers(data.users);
          setCards(data.cards);
          setPurchases(data.purchases);
          setExpenses(data.expenses);
          setInstallmentTermsState(data.installmentTerms);
          console.log(
            '[Supabase] Connected. Loaded:',
            data.users.length,
            'users,',
            data.cards.length,
            'cards,',
            data.expenses.length,
            'expenses'
          );
        } else {
          setSupabaseConnected(false);
          console.warn('[Supabase] Not connected (missing key or request failed). Using local data.');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSupabaseConnected(false);
          console.warn('[Supabase] Not connected (error). Using local data.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setUserProfile = useCallback(
    (_p: IUserProfile | null) => {
      refreshProfile();
    },
    [refreshProfile]
  );

  const setUsersList = useCallback((u: IUserProfile[]) => {
    setUsers(u);
  }, []);

  const addUser = useCallback((user: IUserProfile) => {
    const id = generateUuid();
    const userWithId = { ...user, id };
    setUsers((prev) => [...prev, userWithId]);
    insertUser(userWithId).then(({ error }) => {
      if (error) {
        console.warn('[Supabase] insert user failed:', error.message);
        return;
      }
    });
  }, []);

  const updateUser = useCallback((id: string, updates: Partial<IUserProfile>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
    updateUserInSupabase(id, updates).then(({ error }) => {
      if (error) console.warn('[Supabase] update user failed:', error.message);
      else if (id === profile?.id) refreshProfile();
    });
  }, [profile?.id, refreshProfile]);

  const removeUser = useCallback((id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    deleteUserInSupabase(id).then(({ error }) => {
      if (error) console.warn('[Supabase] delete user failed:', error.message);
    });
  }, []);

  const setCreditCards = useCallback((c: ICreditCard[]) => {
    setCards(c);
  }, []);

  const setPurchasesList = useCallback((p: IPurchase[]) => {
    setPurchases(p);
  }, []);

  const setExpensesList = useCallback((e: IExpense[]) => {
    setExpenses(e);
  }, []);

  const addCard = useCallback((card: ICreditCard) => {
    const id = generateUuid();
    const cardWithId = { ...card, id };
    setCards((prev) => [...prev, cardWithId]);
    insertCard(cardWithId).then(({ error }) => {
      if (error) console.warn('[Supabase] insert card failed:', error.message);
    });
  }, []);

  const addPurchase = useCallback((purchase: IPurchase) => {
    const id = purchase.id && isValidUuid(purchase.id) ? purchase.id : generateUuid();
    const purchaseWithId = { ...purchase, id };
    setPurchases((prev) => [...prev, purchaseWithId]);
    insertPurchase(purchaseWithId).then(({ error }) => {
      if (error) console.warn('[Supabase] insert purchase failed:', error.message);
    });
  }, []);

  const addExpense = useCallback((expense: IExpense) => {
    const id = generateUuid();
    const expenseWithId = { ...expense, id };
    setExpenses((prev) => [...prev, expenseWithId]);
    insertExpense(expenseWithId).then(({ error }) => {
      if (error) console.warn('[Supabase] insert expense failed:', error.message);
    });
  }, []);

  const updateCard = useCallback((id: string, updates: Partial<ICreditCard>) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    updateCardInSupabase(id, updates).then(({ error }) => {
      if (error) console.warn('[Supabase] update card failed:', error.message);
    });
  }, []);

  const removeCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    deleteCardInSupabase(id).then(({ error }) => {
      if (error) console.warn('[Supabase] delete card failed:', error.message);
    });
  }, []);

  const updateExpense = useCallback((id: string, updates: Partial<IExpense>) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
    updateExpenseInSupabase(id, updates).then(({ error }) => {
      if (error) console.warn('[Supabase] update expense failed:', error.message);
    });
  }, []);

  const removeExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    deleteExpenseInSupabase(id).then(({ error }) => {
      if (error) console.warn('[Supabase] delete expense failed:', error.message);
    });
  }, []);

  const addInstallmentTerm = useCallback((term: Omit<IInstallmentTerm, 'id'>) => {
    const id = generateUuid();
    const termWithId = { ...term, id };
    setInstallmentTermsState((prev) => [...prev, termWithId]);
    insertInstallmentTerm(termWithId).then(({ error }) => {
      if (error) console.warn('[Supabase] insert installment term failed:', error.message);
    });
  }, []);

  const removeInstallmentTerm = useCallback((id: string) => {
    setInstallmentTermsState((prev) => prev.filter((t) => t.id !== id));
    deleteInstallmentTermInSupabase(id).then(({ error }) => {
      if (error) console.warn('[Supabase] delete installment term failed:', error.message);
    });
  }, []);

  const setInstallmentTerms = useCallback((terms: IInstallmentTerm[]) => {
    setInstallmentTermsState(terms);
  }, []);

  return {
    profile,
    users,
    cards,
    purchases,
    expenses,
    supabaseConnected,
    paidMonths,
    isMonthPaid,
    setMonthPaid,
    setUserProfile,
    setUsersList,
    addUser,
    updateUser,
    removeUser,
    setCreditCards,
    setPurchasesList,
    setExpensesList,
    addCard,
    addPurchase,
    addExpense,
    updateCard,
    removeCard,
    updateExpense,
    removeExpense,
    installmentTerms,
    addInstallmentTerm,
    removeInstallmentTerm,
    setInstallmentTerms,
  };
}
