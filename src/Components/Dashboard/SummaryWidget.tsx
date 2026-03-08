import React from 'react';
import { View } from 'react-native';
import { Typography } from '../Common/Typography';

interface SummaryWidgetProps {
  label: string;
  value: string;
  sublabel?: string;
  className?: string;
}

export function SummaryWidget({
  label,
  value,
  sublabel,
  className = '',
}: SummaryWidgetProps) {
  return (
    <View className={`${className}`.trim()}>
      <Typography variant="label" className="text-gray-500">
        {label}
      </Typography>
      <Typography variant="hero" className="text-gray-900 mt-1">
        {value}
      </Typography>
      {sublabel ? (
        <Typography variant="caption" className="mt-0.5">
          {sublabel}
        </Typography>
      ) : null}
    </View>
  );
}
