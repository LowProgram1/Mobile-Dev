import { useState, useCallback } from 'react';
import type { IUserProfile } from '../Interfaces/IUserProfile';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IPurchase } from '../Interfaces/IPurchase';
import type { IExpense } from '../Interfaces/IExpense';
import type { IInstallmentTerm } from '../Interfaces/IInstallmentTerm';

const DEFAULT_TERMS: IInstallmentTerm[] = [3, 6, 9, 12, 18, 24].map(
  (value, i) => ({
    id: `term-${value}`,
    label: `${value} Months`,
    value,
  })
);

const MOCK_USERS: IUserProfile[] = [
  {
    id: 'u1',
    display_name: 'Alex Smith',
    email: 'alex@example.com',
    base_currency: 'PHP',
    monthly_budget_goal: 3000,
  },
  {
    id: 'u2',
    display_name: 'Jordan Lee',
    email: 'jordan@example.com',
    base_currency: 'PHP',
    monthly_budget_goal: 2500,
  },
];

/**
 * Local in-memory "database" hook until Supabase is integrated.
 * Replace with Supabase queries when ready.
 */
function generateTermId(): string {
  return `term-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function UseDatabase() {
  const [profile, setProfile] = useState<IUserProfile | null>(null);
  const [users, setUsers] = useState<IUserProfile[]>(MOCK_USERS);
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

  const setUserProfile = useCallback((p: IUserProfile | null) => {
    setProfile(p);
  }, []);

  const setUsersList = useCallback((u: IUserProfile[]) => {
    setUsers(u);
  }, []);

  const addUser = useCallback((user: IUserProfile) => {
    setUsers((prev) => [...prev, user]);
  }, []);

  const updateUser = useCallback((id: string, updates: Partial<IUserProfile>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
  }, []);

  const removeUser = useCallback((id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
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
    setCards((prev) => [...prev, card]);
  }, []);

  const addPurchase = useCallback((purchase: IPurchase) => {
    setPurchases((prev) => [...prev, purchase]);
  }, []);

  const addExpense = useCallback((expense: IExpense) => {
    setExpenses((prev) => [...prev, expense]);
  }, []);

  const updateCard = useCallback((id: string, updates: Partial<ICreditCard>) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }, []);

  const removeCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateExpense = useCallback((id: string, updates: Partial<IExpense>) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  }, []);

  const removeExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addInstallmentTerm = useCallback((term: Omit<IInstallmentTerm, 'id'>) => {
    setInstallmentTermsState((prev) => [
      ...prev,
      { ...term, id: generateTermId() },
    ]);
  }, []);

  const removeInstallmentTerm = useCallback((id: string) => {
    setInstallmentTermsState((prev) => prev.filter((t) => t.id !== id));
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
