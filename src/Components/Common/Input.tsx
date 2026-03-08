import React from 'react';
import { TextInput, View, TextInputProps } from 'react-native';
import { Typography } from './Typography';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  containerClassName = '',
  className = '',
  ...rest
}: InputProps) {
  return (
    <View className={`mb-4 ${containerClassName}`.trim()}>
      {label ? (
        <Typography variant="label" className="text-gray-700 mb-1.5">
          {label}
        </Typography>
      ) : null}
      <TextInput
        className={`bg-white border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-900 ${error ? 'border-red-500' : ''} ${className}`.trim()}
        placeholderTextColor="#9ca3af"
        {...rest}
      />
      {error ? (
        <Typography variant="caption" className="text-red-500 mt-1">
          {error}
        </Typography>
      ) : null}
    </View>
  );
}
