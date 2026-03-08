import React from 'react';
import {
  TouchableOpacity,
  TouchableOpacityProps,
  ActivityIndicator,
} from 'react-native';
import { Typography } from './Typography';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  className?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-gray-900 active:opacity-90',
  secondary: 'bg-gray-100 border border-gray-200 active:opacity-90',
  ghost: 'bg-transparent active:opacity-70',
};

export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  ...rest
}: ButtonProps) {
  const isDark = variant === 'primary';
  return (
    <TouchableOpacity
      className={`rounded-xl py-3.5 px-5 items-center justify-center min-h-[48px] ${variantClasses[variant]} ${className}`.trim()}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={isDark ? '#fff' : '#000'} size="small" />
      ) : (
        <Typography
          variant="bodyBold"
          className={isDark ? 'text-white' : 'text-gray-900'}
        >
          {title}
        </Typography>
      )}
    </TouchableOpacity>
  );
}
