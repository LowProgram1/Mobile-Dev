import React from 'react';
import { View, Pressable } from 'react-native';
import { Typography } from '../Common/Typography';
import type { IExpense } from '../../Interfaces/IExpense';

interface ExpenseRowProps {
  expense: IExpense;
  onPress?: () => void;
  className?: string;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function ExpenseRow({ expense, onPress, className = '' }: ExpenseRowProps) {
  const isInstallment = expense.is_installment && expense.total_installments > 1;
  const badgeLabel = isInstallment
    ? `Month ${expense.installment_number}/${expense.total_installments}`
    : null;

  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center justify-between py-3 px-1 active:opacity-70 ${className}`.trim()}
    >
      <View className="flex-1 min-w-0">
        <Typography variant="bodyBold" className="text-gray-900" numberOfLines={1}>
          {expense.merchant_name}
        </Typography>
        {badgeLabel ? (
          <View className="mt-1 self-start">
            <View className="rounded-md bg-gray-100 px-2 py-0.5">
              <Typography variant="caption" className="text-gray-600 text-xs">
                {badgeLabel}
              </Typography>
            </View>
          </View>
        ) : null}
      </View>
      <Typography variant="bodyBold" className="text-gray-900 ml-3">
        {formatCurrency(expense.amount_paid)}
      </Typography>
    </Pressable>
  );
}
