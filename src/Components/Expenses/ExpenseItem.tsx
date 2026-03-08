import React, { useState } from 'react';
import { View, Pressable, Alert } from 'react-native';
import { Edit2, Trash2, CheckCircle } from 'lucide-react-native';
import { Typography } from '../Common/Typography';
import type { IExpense } from '../../Interfaces/IExpense';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

interface ExpenseItemProps {
  expense: IExpense;
  onEdit: (expense: IExpense) => void;
  onDelete: (expense: IExpense) => void;
  onMarkPaid?: (expense: IExpense) => void;
  className?: string;
}

export function ExpenseItem({
  expense,
  onEdit,
  onDelete,
  onMarkPaid,
  className = '',
}: ExpenseItemProps) {
  const [showActions, setShowActions] = useState(false);
  const isInstallment = expense.is_installment && expense.total_installments > 1;
  const isFullyPaid = isInstallment && expense.installment_number >= expense.total_installments;
  const canMarkNextPaid =
    onMarkPaid && isInstallment && expense.installment_number < expense.total_installments;
  const badgeLabel = isInstallment
    ? `Month ${expense.installment_number}/${expense.total_installments}`
    : null;

  const handleLongPress = () => setShowActions(true);

  const handleMarkPaidPress = () => {
    if (isFullyPaid) {
      Alert.alert('Already paid', 'This expense is already fully paid.', [{ text: 'OK' }]);
      setShowActions(false);
      return;
    }
    const next = expense.installment_number + 1;
    Alert.alert(
      'Mark as paid',
      `Record this payment for ${expense.merchant_name}? Progress will update from Month ${expense.installment_number}/${expense.total_installments} to Month ${next}/${expense.total_installments}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => onMarkPaid?.(expense) },
      ]
    );
    setShowActions(false);
  };

  const handleDeletePress = () => {
    Alert.alert(
      'Delete expense',
      `Remove "${expense.merchant_name}" (${formatCurrency(expense.amount_paid)})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(expense) },
      ]
    );
    setShowActions(false);
  };

  return (
    <View className={`border-b border-gray-100 last:border-b-0 ${className}`.trim()}>
      <Pressable
        onLongPress={handleLongPress}
        onPress={() => showActions && setShowActions(false)}
        className="flex-row items-center justify-between py-3 px-4 active:bg-gray-50"
      >
        <View className="flex-1 min-w-0">
          <Typography variant="bodyBold" className="text-gray-900" numberOfLines={1}>
            {expense.merchant_name}
          </Typography>
          {badgeLabel ? (
            <View className="mt-1 self-start rounded-md bg-gray-100 px-2 py-0.5">
              <Typography variant="caption" className="text-gray-600 text-xs">
                {badgeLabel}
              </Typography>
            </View>
          ) : null}
        </View>
        {!showActions ? (
          <Typography variant="bodyBold" className="text-gray-900 ml-3">
            {formatCurrency(expense.amount_paid)}
          </Typography>
        ) : (
          <View className="flex-row items-center gap-3 ml-2">
            {onMarkPaid && isInstallment ? (
              <Pressable
                onPress={handleMarkPaidPress}
                className={`p-2 rounded-full ${canMarkNextPaid ? 'bg-green-50' : 'bg-gray-100'}`}
                style={!canMarkNextPaid ? { opacity: 0.7 } : undefined}
              >
                <CheckCircle
                  size={18}
                  color={canMarkNextPaid ? '#16a34a' : '#9ca3af'}
                />
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => {
                onEdit(expense);
                setShowActions(false);
              }}
              className="p-2 rounded-full bg-gray-100"
            >
              <Edit2 size={18} color="#111827" />
            </Pressable>
            <Pressable
              onPress={handleDeletePress}
              className="p-2 rounded-full bg-red-50"
            >
              <Trash2 size={18} color="#dc2626" />
            </Pressable>
          </View>
        )}
      </Pressable>
    </View>
  );
}
