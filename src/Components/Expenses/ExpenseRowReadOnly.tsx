import React from 'react';
import { View } from 'react-native';
import { Typography } from '../Common/Typography';
import type { IExpense } from '../../Interfaces/IExpense';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPaymentDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface ExpenseRowReadOnlyProps {
  expense: IExpense;
  className?: string;
}

/**
 * Read-only expense row for client view. Shows merchant, amount, paid date,
 * and for installments the month progress (e.g. Month 2/6).
 */
export function ExpenseRowReadOnly({ expense, className = '' }: ExpenseRowReadOnlyProps) {
  const isInstallment = expense.is_installment && expense.total_installments > 1;
  const installmentLabel = isInstallment
    ? `Month ${expense.installment_number}/${expense.total_installments}`
    : null;

  return (
    <View
      className={`flex-row items-center justify-between py-3 px-4 border-b border-gray-100 ${className}`.trim()}
    >
      <View className="flex-1 min-w-0">
        <Typography variant="bodyBold" className="text-gray-900" numberOfLines={1}>
          {expense.merchant_name}
        </Typography>
        <Typography variant="caption" className="text-gray-500 mt-0.5">
          Paid on {formatPaymentDate(expense.payment_date)}
        </Typography>
        {installmentLabel ? (
          <View className="mt-1 self-start rounded-md bg-gray-100 px-2 py-0.5">
            <Typography variant="caption" className="text-gray-600 text-xs">
              {installmentLabel}
            </Typography>
          </View>
        ) : null}
      </View>
      <Typography variant="bodyBold" className="text-gray-900 ml-3">
        {formatCurrency(expense.amount_paid)}
      </Typography>
    </View>
  );
}
