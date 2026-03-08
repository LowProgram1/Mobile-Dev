import React from 'react';
import { Text, TextProps } from 'react-native';

type Variant =
  | 'hero'
  | 'title1'
  | 'title2'
  | 'title3'
  | 'body'
  | 'bodyBold'
  | 'caption'
  | 'label';

interface TypographyProps extends TextProps {
  variant?: Variant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  hero: 'text-4xl font-semibold tracking-tight',
  title1: 'text-2xl font-semibold',
  title2: 'text-xl font-medium',
  title3: 'text-lg font-medium',
  body: 'text-base',
  bodyBold: 'text-base font-semibold',
  caption: 'text-sm text-gray-500',
  label: 'text-xs font-medium text-gray-500 uppercase tracking-wider',
};

export function Typography({
  variant = 'body',
  children,
  className = '',
  ...rest
}: TypographyProps) {
  const combinedClassName = `${variantClasses[variant]} ${className}`.trim();
  return (
    <Text className={combinedClassName} {...rest}>
      {children}
    </Text>
  );
}
