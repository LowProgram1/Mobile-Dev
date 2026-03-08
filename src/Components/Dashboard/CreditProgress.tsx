import React from 'react';
import { View } from 'react-native';
import { Typography } from '../Common/Typography';

interface CreditProgressProps {
  usedAmount: number;
  limit: number;
  label?: string;
  className?: string;
}

export function CreditProgress({
  usedAmount,
  limit,
  label = 'Credit used',
  className = '',
}: CreditProgressProps) {
  const percentage = limit > 0 ? Math.min(100, (usedAmount / limit) * 100) : 0;
  const isHigh = percentage >= 75;
  const isMedium = percentage >= 50 && percentage < 75;

  return (
    <View className={`${className}`.trim()}>
      <View className="flex-row justify-between items-center mb-2">
        <Typography variant="caption">{label}</Typography>
        <Typography variant="bodyBold">
          {usedAmount.toLocaleString()} / {limit.toLocaleString()}
        </Typography>
      </View>
      <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <View
          className={`h-full rounded-full ${
            isHigh ? 'bg-red-500' : isMedium ? 'bg-amber-500' : 'bg-gray-900'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </View>
    </View>
  );
}
