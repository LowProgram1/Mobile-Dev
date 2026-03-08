import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  SafeAreaView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Search } from 'lucide-react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { Button } from '../Components/Common/Button';
import { Input } from '../Components/Common/Input';
import { UseDatabase } from '../Hooks/UseDatabase';
import type { IUserProfile } from '../Interfaces/IUserProfile';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IPurchase } from '../Interfaces/IPurchase';
import type { PurchaseType } from '../Interfaces/IPurchase';

type TransactionType = 'FP' | 'CI' | 'PC';

const defaultDate = () => new Date().toISOString().slice(0, 10);

function generatePurchaseId(): string {
  return `p-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AddExpenseScreen() {
  const {
    users,
    cards,
    installmentTerms,
    addPurchase,
  } = UseDatabase();

  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<IUserProfile | null>(null);
  const [selectedCard, setSelectedCard] = useState<ICreditCard | null>(null);
  const [transactionType, setTransactionType] = useState<TransactionType>('FP');
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(defaultDate());
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    if (!userSearch.trim()) return users;
    const q = userSearch.trim().toLowerCase();
    return users.filter(
      (u) =>
        u.display_name.toLowerCase().includes(q) ||
        (u.email && u.email.toLowerCase().includes(q))
    );
  }, [users, userSearch]);

  const userCards = useMemo(() => {
    if (!selectedUser) return [];
    return cards.filter(
      (c) => c.user_id === selectedUser.id && c.is_active
    );
  }, [cards, selectedUser]);

  const selectedTerm = useMemo(() => {
    if (!selectedTermId) return null;
    return installmentTerms.find((t) => t.id === selectedTermId) ?? null;
  }, [installmentTerms, selectedTermId]);

  const needsInstallmentTerm = transactionType === 'CI' || transactionType === 'PC';
  const monthlyPrincipal = useMemo(() => {
    if (!needsInstallmentTerm || !selectedTerm || !amount.trim()) return null;
    const amt = parseFloat(amount);
    return isNaN(amt) || amt <= 0 ? null : amt / selectedTerm.value;
  }, [needsInstallmentTerm, selectedTerm, amount]);

  const handleUserSelect = (user: IUserProfile) => {
    setSelectedUser(user);
    setSelectedCard(null);
    setUserSearch('');
  };

  const handleSubmit = () => {
    setError('');
    setSuccessMessage(null);

    if (!selectedUser) {
      setError('Please select a user');
      return;
    }
    if (!selectedCard) {
      setError('Please select a card');
      return;
    }
    const desc = description.trim();
    if (!desc) {
      setError('Description is required');
      return;
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setError('Amount must be a valid number greater than 0');
      return;
    }
    if (needsInstallmentTerm && !selectedTermId) {
      setError('Installment term is required for CI or PC');
      return;
    }

    const purchaseType: PurchaseType =
      transactionType === 'FP' ? 'full_payment' : 'cash_installment';
    const termMonths = selectedTerm?.value ?? 1;

    const purchase: IPurchase = {
      id: generatePurchaseId(),
      card_id: selectedCard.id,
      description: desc,
      amount: amt,
      category: category.trim() || 'Uncategorized',
      purchase_date: purchaseDate || defaultDate(),
      type: purchaseType,
      total_installments: termMonths,
      current_installment: 1,
      interest_rate: 0,
      assigned_user_id: selectedUser.id,
      installment_duration: needsInstallmentTerm ? termMonths : undefined,
    };

    addPurchase(purchase);
    setSuccessMessage(`Expense successfully assigned to ${selectedUser.display_name}`);
    setTimeout(() => setSuccessMessage(null), 4000);

    setSelectedUser(null);
    setSelectedCard(null);
    setTransactionType('FP');
    setSelectedTermId(null);
    setDescription('');
    setAmount('');
    setCategory('');
    setPurchaseDate(defaultDate());
  };

  const termsSorted = useMemo(
    () => [...installmentTerms].sort((a, b) => a.value - b.value),
    [installmentTerms]
  );

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View className="mb-3 p-2 rounded-lg border border-red-200 bg-red-50">
              <Typography variant="caption" className="text-red-600">
                {error}
              </Typography>
            </View>
          ) : null}
          {successMessage ? (
            <View className="mb-3 p-2 rounded-lg border border-green-200 bg-green-50">
              <Typography variant="caption" className="text-green-700">
                {successMessage}
              </Typography>
            </View>
          ) : null}

          {/* User Picker */}
          <Typography variant="label" className="text-gray-700 mb-1.5">
            Target User *
          </Typography>
          {selectedUser ? (
            <Card className="p-3 mb-3 flex-row items-center justify-between">
              <View>
                <Typography variant="bodyBold" className="text-gray-900">
                  {selectedUser.display_name}
                </Typography>
                <Typography variant="caption" className="text-gray-500">
                  {selectedUser.email}
                </Typography>
              </View>
              <Pressable
                onPress={() => {
                  setSelectedUser(null);
                  setSelectedCard(null);
                }}
                className="p-2"
              >
                <Typography variant="caption" className="text-gray-600">
                  Change
                </Typography>
              </Pressable>
            </Card>
          ) : (
            <>
              <View className="flex-row items-center bg-white border border-gray-200 rounded-xl px-3 mb-2">
                <Search size={20} color="#9ca3af" />
                <TextInput
                  className="flex-1 py-3 px-2 text-base text-gray-900"
                  placeholder="Search by name or email..."
                  placeholderTextColor="#9ca3af"
                  value={userSearch}
                  onChangeText={setUserSearch}
                />
              </View>
              <Card className="max-h-48 overflow-hidden mb-3">
                <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
                  {filteredUsers.map((user) => (
                    <Pressable
                      key={user.id}
                      onPress={() => handleUserSelect(user)}
                      className="py-3 px-5 border-b border-gray-100 active:bg-gray-50"
                    >
                      <Typography variant="body" className="text-gray-900">
                        {user.display_name}
                      </Typography>
                      <Typography variant="caption" className="text-gray-500">
                        {user.email}
                      </Typography>
                    </Pressable>
                  ))}
                  {filteredUsers.length === 0 ? (
                    <View className="p-5">
                      <Typography variant="caption" className="text-gray-500 text-center">
                        No users match
                      </Typography>
                    </View>
                  ) : null}
                </ScrollView>
              </Card>
            </>
          )}

          {/* Card Picker */}
          <Typography variant="label" className="text-gray-700 mb-1.5">
            Card *
          </Typography>
          {!selectedUser ? (
            <View className="p-4 rounded-xl bg-gray-100 border border-gray-200 mb-3">
              <Typography variant="caption" className="text-gray-500">
                Select a user first
              </Typography>
            </View>
          ) : userCards.length === 0 ? (
            <View className="p-4 rounded-xl bg-amber-50 border border-amber-200 mb-3">
              <Typography variant="caption" className="text-amber-800">
                No active cards for this user
              </Typography>
            </View>
          ) : (
            <Card className="overflow-hidden mb-3">
              {userCards.map((card) => (
                <Pressable
                  key={card.id}
                  onPress={() => setSelectedCard(card)}
                  className={`py-3 px-5 border-b border-gray-100 last:border-b-0 flex-row items-center justify-between ${
                    selectedCard?.id === card.id ? 'bg-gray-50' : ''
                  }`}
                >
                  <Typography variant="body" className="text-gray-900">
                    {card.card_name}
                  </Typography>
                  <Typography variant="caption" className="text-gray-500">
                    •••• {card.last_four}
                  </Typography>
                </Pressable>
              ))}
            </Card>
          )}

          {/* Transaction Type */}
          <Typography variant="label" className="text-gray-700 mb-1.5">
            Transaction type
          </Typography>
          <View className="flex-row gap-2 mb-4">
            {(['FP', 'CI', 'PC'] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => {
                  setTransactionType(t);
                  if (t === 'FP') setSelectedTermId(null);
                }}
                className={`flex-1 py-3 rounded-xl items-center border ${
                  transactionType === t
                    ? 'bg-gray-900 border-gray-900'
                    : 'bg-white border-gray-200'
                }`}
              >
                <Typography
                  variant="bodyBold"
                  className={transactionType === t ? 'text-white' : 'text-gray-700'}
                >
                  {t}
                </Typography>
              </Pressable>
            ))}
          </View>

          {/* Installment Term (when CI or PC) */}
          {needsInstallmentTerm && (
            <>
              <Typography variant="label" className="text-gray-700 mb-1.5">
                Installment term *
              </Typography>
              <Card className="overflow-hidden mb-3">
                {termsSorted.map((term) => (
                  <Pressable
                    key={term.id}
                    onPress={() => setSelectedTermId(term.id)}
                    className={`py-3 px-5 border-b border-gray-100 last:border-b-0 ${
                      selectedTermId === term.id ? 'bg-gray-50' : ''
                    }`}
                  >
                    <Typography variant="body" className="text-gray-900">
                      {term.label}
                    </Typography>
                  </Pressable>
                ))}
                {termsSorted.length === 0 ? (
                  <View className="p-5">
                    <Typography variant="caption" className="text-gray-500 text-center">
                      Add terms in Manage Terms
                    </Typography>
                  </View>
                ) : null}
              </Card>
              {monthlyPrincipal != null && (
                <View className="mb-3 p-3 rounded-xl bg-gray-100">
                  <Typography variant="caption" className="text-gray-500">
                    Monthly principal
                  </Typography>
                  <Typography variant="bodyBold" className="text-gray-900">
                    {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(monthlyPrincipal)}
                  </Typography>
                </View>
              )}
            </>
          )}

          <Input
            label="Description *"
            value={description}
            onChangeText={setDescription}
            placeholder="e.g. MacBook Pro"
            containerClassName="mb-2"
          />
          <Input
            label="Amount *"
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
            containerClassName="mb-2"
          />
          <Input
            label="Category"
            value={category}
            onChangeText={setCategory}
            placeholder="e.g. Electronics"
            containerClassName="mb-2"
          />
          <Input
            label="Purchase date"
            value={purchaseDate}
            onChangeText={setPurchaseDate}
            placeholder="YYYY-MM-DD"
            containerClassName="mb-4"
          />

          <Button title="Assign expense" onPress={handleSubmit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
