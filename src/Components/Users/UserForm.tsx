import React, { useState, useEffect } from 'react';
import { View, Modal, Pressable } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { Typography } from '../Common/Typography';
import { Button } from '../Common/Button';
import { Input } from '../Common/Input';
import type { IUserProfile, UserRole } from '../../Interfaces/IUserProfile';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
];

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
  const [role, setRole] = useState<UserRole>(initialValues?.role ?? 'user');
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialValues) {
      setDisplayName(initialValues.display_name);
      setEmail(initialValues.email);
      setBaseCurrency(initialValues.base_currency);
      setRole(initialValues.role ?? 'user');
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
      role,
    });
  };

  const roleLabel = ROLES.find((r) => r.value === role)?.label ?? 'User';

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
      <View className="mb-4">
        <Typography variant="label" className="text-gray-700 mb-1.5">
          Role
        </Typography>
        <Pressable
          onPress={() => setRoleDropdownOpen(true)}
          className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex-row items-center justify-between"
        >
          <Typography variant="body" className="text-gray-900">
            {roleLabel}
          </Typography>
          <ChevronDown size={20} color="#6b7280" />
        </Pressable>
      </View>
      <Modal
        visible={roleDropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setRoleDropdownOpen(false)}
      >
        <Pressable
          className="flex-1 bg-black/40 justify-center px-6"
          onPress={() => setRoleDropdownOpen(false)}
        >
          <Pressable
            className="bg-white rounded-2xl overflow-hidden"
            onPress={(e) => e.stopPropagation()}
          >
            {ROLES.map((r) => (
              <Pressable
                key={r.value}
                onPress={() => {
                  setRole(r.value);
                  setRoleDropdownOpen(false);
                }}
                className={`px-4 py-4 border-b border-gray-100 last:border-b-0 ${role === r.value ? 'bg-gray-50' : ''}`}
              >
                <Typography
                  variant="body"
                  className={role === r.value ? 'text-gray-900 font-medium' : 'text-gray-700'}
                >
                  {r.label}
                </Typography>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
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
