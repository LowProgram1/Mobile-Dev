import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IPurchase } from '../Interfaces/IPurchase';
import type { IExpense } from '../Interfaces/IExpense';
import type { IUserProfile } from '../Interfaces/IUserProfile';

export type SpendingDistribution = {
  fullPayment: number;
  cashInstallment: number;
  paidOrOther: number;
  labels: { fp: string; ci: string; pc: string };
};

/**
 * OOP service for credit card and purchase calculations.
 * Handles outstanding balance, monthly due, and available credit.
 */
export class CalculationService {
  /**
   * Compute outstanding balance for a single purchase.
   * For full_payment: remaining = amount (if not yet "paid" in our model we treat as balance).
   * For cash_installment: (amount / total_installments) * remaining_months + proportional interest.
   */
  static getPurchaseOutstandingBalance(purchase: IPurchase): number {
    if (purchase.type === 'full_payment') {
      return purchase.amount;
    }
    const remainingInstallments = Math.max(
      0,
      purchase.total_installments - purchase.current_installment
    );
    const principalPerMonth = purchase.amount / purchase.total_installments;
    const principalRemaining = principalPerMonth * remainingInstallments;
    const interestFactor = 1 + (purchase.interest_rate ?? 0) / 100;
    return principalRemaining * interestFactor;
  }

  /**
   * Sum outstanding balance across all purchases for a card (or all cards).
   */
  static getOutstandingBalance(
    purchases: IPurchase[],
    cardId?: string
  ): number {
    const filtered = cardId
      ? purchases.filter((p) => p.card_id === cardId)
      : purchases;
    return filtered.reduce(
      (sum, p) => sum + CalculationService.getPurchaseOutstandingBalance(p),
      0
    );
  }

  /**
   * Monthly installment principal for a single installment purchase.
   */
  static getMonthlyInstallmentPrincipal(purchase: IPurchase): number {
    if (purchase.type === 'full_payment') return 0;
    return purchase.amount / purchase.total_installments;
  }

  /**
   * Check if a full_payment purchase is "due this month" (simplified: same month as purchase_date).
   * In a real app you'd use closing_day/due_day; here we use purchase_date for demo.
   */
  static isFullPaymentDueThisMonth(
    purchase: IPurchase,
    referenceDate: Date = new Date()
  ): boolean {
    if (purchase.type !== 'full_payment') return false;
    const d = new Date(purchase.purchase_date);
    return (
      d.getMonth() === referenceDate.getMonth() &&
      d.getFullYear() === referenceDate.getFullYear()
    );
  }

  /**
   * Total monthly due: full payments due this month + sum of monthly installment principals
   * for all active installment purchases.
   */
  static getMonthlyDue(
    purchases: IPurchase[],
    cardId?: string,
    referenceDate: Date = new Date()
  ): number {
    const filtered = cardId
      ? purchases.filter((p) => p.card_id === cardId)
      : purchases;
    let due = 0;
    for (const p of filtered) {
      if (p.type === 'full_payment' && CalculationService.isFullPaymentDueThisMonth(p, referenceDate)) {
        due += p.amount;
      }
      if (p.type === 'cash_installment') {
        due += CalculationService.getMonthlyInstallmentPrincipal(p);
      }
    }
    return due;
  }

  /**
   * Available credit = credit_limit - outstanding_balance (for one card or aggregated).
   */
  static getAvailableCredit(
    creditLimit: number,
    purchases: IPurchase[],
    cardId?: string
  ): number {
    const outstanding = CalculationService.getOutstandingBalance(
      purchases,
      cardId
    );
    return Math.max(0, creditLimit - outstanding);
  }

  /**
   * Aggregate totals for multiple cards and purchases (e.g. dashboard).
   */
  static getAggregates(
    cards: ICreditCard[],
    purchases: IPurchase[],
    referenceDate: Date = new Date()
  ): {
    totalOutstanding: number;
    totalMonthlyDue: number;
    totalCreditLimit: number;
    totalAvailableCredit: number;
  } {
    const activeCards = cards.filter((c) => c.is_active);
    let totalOutstanding = 0;
    let totalMonthlyDue = 0;
    let totalCreditLimit = 0;
    for (const card of activeCards) {
      totalOutstanding += CalculationService.getOutstandingBalance(
        purchases,
        card.id
      );
      totalMonthlyDue += CalculationService.getMonthlyDue(
        purchases,
        card.id,
        referenceDate
      );
      totalCreditLimit += card.credit_limit;
    }
    const totalAvailableCredit = Math.max(
      0,
      totalCreditLimit - totalOutstanding
    );
    return {
      totalOutstanding,
      totalMonthlyDue,
      totalCreditLimit,
      totalAvailableCredit,
    };
  }

  /**
   * Sum all expenses (amount_paid) that occurred in a specific month.
   * Used for monthly expense aggregation (full payments + installment portions).
   */
  static getMonthlyExpenses(
    expenses: IExpense[],
    month: number,
    year: number = new Date().getFullYear()
  ): number {
    return expenses
      .filter((e) => {
        const d = new Date(e.payment_date);
        return d.getMonth() === month && d.getFullYear() === year;
      })
      .reduce((sum, e) => sum + e.amount_paid, 0);
  }

  /**
   * Filter expenses by card_id for card-specific expense views.
   */
  static getExpensesByCard(
    expenses: IExpense[],
    cardId: string
  ): IExpense[] {
    return expenses.filter((e) => e.card_id === cardId);
  }

  /**
   * Sum expenses (amount_paid) for a specific card in a given month.
   */
  static getMonthlyExpensesForCard(
    expenses: IExpense[],
    cardId: string,
    month: number,
    year: number = new Date().getFullYear()
  ): number {
    const byCard = CalculationService.getExpensesByCard(expenses, cardId);
    return CalculationService.getMonthlyExpenses(byCard, month, year);
  }

  /**
   * Principal portion due in a specific month for an installment purchase.
   * Returns the per-month principal for that purchase (one installment's share).
   */
  static getPrincipalPortionForMonth(
    purchase: IPurchase,
    month: number,
    year: number
  ): number {
    if (purchase.type === 'full_payment') return 0;
    const purchaseDate = new Date(purchase.purchase_date);
    const startYear = purchaseDate.getFullYear();
    const startMonth = purchaseDate.getMonth();
    const monthsSinceStart = (year - startYear) * 12 + (month - startMonth);
    if (
      monthsSinceStart < 0 ||
      monthsSinceStart >= purchase.total_installments
    ) {
      return 0;
    }
    return purchase.amount / purchase.total_installments;
  }

  /**
   * Filter expenses by user_id for user-specific expense views.
   * Optionally include expenses by card ownership when cards are provided.
   */
  static getExpensesByUserId(
    expenses: IExpense[],
    userId: string,
    cards?: ICreditCard[]
  ): IExpense[] {
    const userCardIds =
      cards?.filter((c) => c.user_id === userId).map((c) => c.id) ?? [];
    return expenses.filter(
      (e) =>
        e.user_id === userId ||
        (userCardIds.length > 0 && userCardIds.includes(e.card_id))
    );
  }

  /**
   * Total outstanding balance for a user across all their cards.
   */
  static getUserTotalDebt(
    userId: string,
    cards: ICreditCard[],
    purchases: IPurchase[]
  ): number {
    const userCards = cards.filter((c) => c.user_id === userId);
    return userCards.reduce(
      (sum, card) =>
        sum + CalculationService.getOutstandingBalance(purchases, card.id),
      0
    );
  }

  /**
   * Monthly expenses total for a user (all their expenses in the month).
   */
  static getMonthlyExpensesForUser(
    expenses: IExpense[],
    userId: string,
    month: number,
    year: number,
    cards?: ICreditCard[]
  ): number {
    const byUser = CalculationService.getExpensesByUserId(
      expenses,
      userId,
      cards
    );
    return CalculationService.getMonthlyExpenses(byUser, month, year);
  }

  /**
   * Global stats for dashboard: total debt and total users count.
   */
  static getGlobalStats(
    users: IUserProfile[],
    cards: ICreditCard[],
    purchases: IPurchase[]
  ): { totalDebt: number; totalUsers: number } {
    const totalDebt = CalculationService.getOutstandingBalance(purchases);
    return {
      totalDebt,
      totalUsers: users.length,
    };
  }

  /**
   * Per-card stats: debt and availability for one card.
   */
  static getCardStats(
    cardId: string,
    card: ICreditCard,
    purchases: IPurchase[],
    expenses: IExpense[],
    month?: number,
    year?: number
  ): {
    debt: number;
    available: number;
    monthlyDue: number;
    monthlySpend: number;
  } {
    const now = new Date();
    const m = month ?? now.getMonth();
    const y = year ?? now.getFullYear();
    const debt = CalculationService.getOutstandingBalance(purchases, cardId);
    const available = CalculationService.getAvailableCredit(
      card.credit_limit,
      purchases,
      cardId
    );
    const monthlyDue = CalculationService.getMonthlyDue(
      purchases,
      cardId,
      new Date(y, m, 1)
    );
    const monthlySpend = CalculationService.getMonthlyExpensesForCard(
      expenses,
      cardId,
      m,
      y
    );
    return { debt, available, monthlyDue, monthlySpend };
  }

  /**
   * Per-user stats: total debt and expense history summary for one user.
   */
  static getUserStats(
    userId: string,
    cards: ICreditCard[],
    purchases: IPurchase[],
    expenses: IExpense[],
    month?: number,
    year?: number
  ): {
    totalDebt: number;
    monthlySpend: number;
    expenseCount: number;
  } {
    const now = new Date();
    const m = month ?? now.getMonth();
    const y = year ?? now.getFullYear();
    const totalDebt = CalculationService.getUserTotalDebt(
      userId,
      cards,
      purchases
    );
    const userExpenses = CalculationService.getExpensesByUserId(
      expenses,
      userId,
      cards
    );
    const monthlySpend = CalculationService.getMonthlyExpensesForUser(
      expenses,
      userId,
      m,
      y,
      cards
    );
    return {
      totalDebt,
      monthlySpend,
      expenseCount: userExpenses.length,
    };
  }

  /**
   * Spending distribution for dashboard pie chart: FP (Full Payment), CI (Cash Installment), PC (Paid/Current).
   * Uses purchases to bucket by type; PC = amount already "paid" this month from expenses.
   */
  static getSpendingDistribution(
    purchases: IPurchase[],
    expenses: IExpense[],
    month?: number,
    year?: number
  ): SpendingDistribution {
    const now = new Date();
    const m = month ?? now.getMonth();
    const y = year ?? now.getFullYear();

    let fullPayment = 0;
    let cashInstallment = 0;
    for (const p of purchases) {
      if (p.type === 'full_payment') fullPayment += p.amount;
      else cashInstallment += p.amount;
    }

    const paidOrOther = expenses
      .filter((e) => {
        const d = new Date(e.payment_date);
        return d.getMonth() === m && d.getFullYear() === y;
      })
      .reduce((sum, e) => sum + e.amount_paid, 0);

    return {
      fullPayment,
      cashInstallment,
      paidOrOther,
      labels: {
        fp: 'Full Payment',
        ci: 'Cash Installment',
        pc: 'Paid This Month',
      },
    };
  }
}
