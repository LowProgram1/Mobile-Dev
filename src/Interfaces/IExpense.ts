export interface IExpense {
  id: string;
  user_id?: string;
  card_id: string;
  purchase_id: string;
  merchant_name: string;
  amount_paid: number;
  payment_date: string;
  is_installment: boolean;
  installment_number: number;
  total_installments: number;
}
