import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import { Typography } from '../Common/Typography';
import { Button } from '../Common/Button';
import { Input } from '../Common/Input';
import type { IUserProfile } from '../../Interfaces/IUserProfile';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface UserFormProps {
  initialValues?: IUserProfile | null;
  onSubmit: (data: Omit<IUserProfile, 'id'>) => void;
  onCancel: () => void;
  submitLabel?: string;
}

export function UserForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
}: UserFormProps) {
  const [display_name, setDisplayName] = useState(initialValues?.display_name ?? '');
  const [email, setEmail] = useState(initialValues?.email ?? '');
  const [base_currency, setBaseCurrency] = useState(
    initialValues?.base_currency ?? 'PHP'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialValues) {
      setDisplayName(initialValues.display_name);
      setEmail(initialValues.email);
      setBaseCurrency(initialValues.base_currency);
    }
  }, [initialValues?.id]);

  const handleSubmit = () => {
    setError('');
    const name = display_name.trim();
    if (!name) {
      setError('Display name is required');
      return;
    }
    const emailTrim = email.trim();
    if (!emailTrim) {
      setError('Email is required');
      return;
    }
    if (!EMAIL_REGEX.test(emailTrim)) {
      setError('Please enter a valid email address');
      return;
    }
    onSubmit({
      display_name: name,
      email: emailTrim,
      base_currency: base_currency.trim() || 'PHP',
      monthly_budget_goal: initialValues?.monthly_budget_goal ?? 0,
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
        label="Display name"
        value={display_name}
        onChangeText={setDisplayName}
        placeholder="e.g. Alex Smith"
      />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="alex@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Input
        label="Base currency"
        value={base_currency}
        onChangeText={setBaseCurrency}
        placeholder="PHP"
      />
      <View className="flex-row gap-2 mt-2">
        <Button title="Cancel" variant="secondary" onPress={onCancel} className="flex-1" />
        <Button title={submitLabel} onPress={handleSubmit} className="flex-1" />
      </View>
    </View>
  );
}
