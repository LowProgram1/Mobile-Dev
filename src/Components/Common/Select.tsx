import React from 'react';
import { View, Pressable } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { Typography } from './Typography';

export interface SelectOption<T = string> {
  label: string;
  value: T;
}

interface SelectProps<T = string> {
  label?: string;
  value: T | null;
  options: SelectOption<T>[];
  onSelect: (value: T) => void;
  placeholder?: string;
  containerClassName?: string;
}

export function Select<T = string>({
  label,
  value,
  options,
  onSelect,
  placeholder = 'Select…',
  containerClassName = '',
}: SelectProps<T>) {
  const selected = value != null ? options.find((o) => o.value === value) : null;
  const display = selected?.label ?? placeholder;

  return (
    <View className={`mb-4 ${containerClassName}`.trim()}>
      {label ? (
        <Typography variant="label" className="text-gray-700 mb-1.5">
          {label}
        </Typography>
      ) : null}
      <View className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {options.map((opt) => (
          <Pressable
            key={String(opt.value)}
            onPress={() => onSelect(opt.value)}
            className={`flex-row items-center justify-between px-4 py-3 border-b border-gray-100 last:border-b-0 ${opt.value === value ? 'bg-gray-50' : ''}`}
          >
            <Typography
              variant="body"
              className={opt.value === value ? 'text-gray-900 font-medium' : 'text-gray-600'}
            >
              {opt.label}
            </Typography>
            {opt.value === value ? (
              <View className="w-2 h-2 rounded-full bg-gray-900" />
            ) : null}
          </Pressable>
        ))}
      </View>
      {options.length === 0 ? (
        <Typography variant="caption" className="text-gray-500 py-2">
          {display}
        </Typography>
      ) : null}
    </View>
  );
}
