import React from 'react';
import { View, ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <View
      className={`rounded-2xl bg-white shadow-sm border border-gray-100/80 ${className}`.trim()}
      {...rest}
    >
      {children}
    </View>
  );
}
