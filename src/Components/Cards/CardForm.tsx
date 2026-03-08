import React, { useState, useEffect } from 'react';
import { View, Pressable } from 'react-native';
import { Typography } from '../Common/Typography';
import { Button } from '../Common/Button';
import { Input } from '../Common/Input';
import type { ICreditCard } from '../../Interfaces/ICreditCard';

const COLOR_PRESETS = [
  { label: 'Dark', value: '#1a1a1a' },
  { label: 'Teal', value: '#0f766e' },
  { label: 'Slate', value: '#334155' },
  { label: 'Indigo', value: '#4338ca' },
];

interface CardFormProps {
  initialValues?: ICreditCard | null;
  onSubmit: (data: Partial<ICreditCard> & { card_name: string; credit_limit: number; closing_day: number; due_day: number; color_theme: string; card_number?: string; last_four?: string }) => void;
  onCancel: () => void;
  submitLabel?: string;
}

export function CardForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
}: CardFormProps) {
  const isEdit = Boolean(initialValues?.id);
  const [card_name, setCardName] = useState(initialValues?.card_name ?? '');
  const [card_number, setCardNumber] = useState(
    initialValues?.card_number ?? initialValues?.last_four ?? ''
  );
  const [credit_limit, setCreditLimit] = useState(
    initialValues?.credit_limit != null ? String(initialValues.credit_limit) : ''
  );
  const [closing_day, setClosingDay] = useState(
    initialValues?.closing_day != null ? String(initialValues.closing_day) : ''
  );
  const [due_day, setDueDay] = useState(
    initialValues?.due_day != null ? String(initialValues.due_day) : ''
  );
  const [color_theme, setColorTheme] = useState(
    initialValues?.color_theme ?? COLOR_PRESETS[0].value
  );
  const [error, setError] = useState('');

  const handleCardNumberChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, '');
    setCardNumber(digitsOnly);
  };

  useEffect(() => {
    if (initialValues) {
      setCardName(initialValues.card_name);
      setCardNumber(initialValues.card_number ?? initialValues.last_four ?? '');
      setCreditLimit(String(initialValues.credit_limit));
      setClosingDay(String(initialValues.closing_day));
      setDueDay(String(initialValues.due_day));
      setColorTheme(initialValues.color_theme);
    }
  }, [initialValues?.id]);

  const handleSubmit = () => {
    setError('');
    const name = card_name.trim();
    if (!name) {
      setError('Card name is required');
      return;
    }
    const digitsOnly = card_number.replace(/\D/g, '');
    const limit = parseInt(credit_limit, 10);
    const closing = parseInt(closing_day, 10);
    const due = parseInt(due_day, 10);
    if (isNaN(limit) || limit <= 0) {
      setError('Credit limit must be a valid number');
      return;
    }
    if (isNaN(closing) || isNaN(due)) {
      setError('Closing and due day must be 1–31');
      return;
    }
    const lastFour =
      digitsOnly.length >= 4
        ? digitsOnly.slice(-4)
        : (initialValues?.last_four ?? '');
    onSubmit({
      card_name: name,
      credit_limit: limit,
      closing_day: Math.min(31, Math.max(1, closing)),
      due_day: Math.min(31, Math.max(1, due)),
      color_theme,
      card_number: digitsOnly || undefined,
      last_four: lastFour || undefined,
    });
  };

  return (
    <View className="mb-4">
      {error ? (
        <View className="mb-3 p-2 rounded-lg border border-red-200 bg-red-50">
          <Typography variant="caption" className="text-red-600">
            {error}
          </Typography>
        </View>
      ) : null}
      <Input
        label="Card name"
        value={card_name}
        onChangeText={setCardName}
        placeholder="e.g. Apple Card"
      />
      <Input
        label="Card number (digits only)"
        value={card_number}
        onChangeText={handleCardNumberChange}
        placeholder="e.g. 1234567890124231"
        keyboardType="number-pad"
        maxLength={19}
      />
      <Input
        label="Credit limit"
        value={credit_limit}
        onChangeText={setCreditLimit}
        placeholder="10000"
        keyboardType="number-pad"
      />
      <Input
        label="Closing day (1–31)"
        value={closing_day}
        onChangeText={setClosingDay}
        placeholder="15"
        keyboardType="number-pad"
      />
      <Input
        label="Due day (1–31)"
        value={due_day}
        onChangeText={setDueDay}
        placeholder="1"
        keyboardType="number-pad"
      />
      <Typography variant="label" className="text-gray-700 mb-1.5">
        Color theme
      </Typography>
      <View className="flex-row flex-wrap gap-2 mb-3">
        {COLOR_PRESETS.map((preset) => (
          <Pressable
            key={preset.value}
            onPress={() => setColorTheme(preset.value)}
            className="w-10 h-10 rounded-full border-2 border-gray-200"
            style={{
              backgroundColor: preset.value,
              borderColor: color_theme === preset.value ? '#111827' : '#e5e7eb',
            }}
          />
        ))}
      </View>
      <View className="flex-row gap-2">
        <Button title="Cancel" variant="secondary" onPress={onCancel} className="flex-1" />
        <Button title={submitLabel} onPress={handleSubmit} className="flex-1" />
      </View>
    </View>
  );
}
