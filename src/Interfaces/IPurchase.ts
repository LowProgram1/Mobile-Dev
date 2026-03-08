export type PurchaseType = 'full_payment' | 'cash_installment';

export interface IPurchase {
  id: string;
  card_id: string;
  description: string;
  amount: number;
  category: string;
  purchase_date: string;
  type: PurchaseType;
  total_installments: number;
  current_installment: number;
  interest_rate: number;
  /** User this purchase is assigned to (admin expense entry). */
  assigned_user_id?: string;
  /** Installment duration in months (from Installment Terms). */
  installment_duration?: number;
}
