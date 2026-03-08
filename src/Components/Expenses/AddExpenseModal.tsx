import React, { useState, useMemo } from 'react';
import {
  View,
  Modal,
  Pressable,
  TouchableOpacity,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { ChevronDown, Calendar } from 'lucide-react-native';
import { Typography } from '../Common/Typography';
import { Button } from '../Common/Button';
import { Input } from '../Common/Input';
import type { IExpense } from '../../Interfaces/IExpense';
import type { IInstallmentTerm } from '../../Interfaces/IInstallmentTerm';
import type { IUserProfile } from '../../Interfaces/IUserProfile';
import type { PurchaseType } from '../../Interfaces/IPurchase';

const isWeb = Platform.OS === 'web';
const DateTimePicker = !isWeb
  ? require('@react-native-community/datetimepicker').default
  : null;

export type InstallmentTypeChoice = 'purchase_covert' | 'cash_installment';

const defaultDate = () => new Date().toISOString().slice(0, 10);

function formatDatePosted(dateStr: string): string {
  if (!dateStr || !dateStr.trim()) return '';
  const d = new Date(dateStr.trim());
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export interface AddExpenseFormValues {
  merchant_name: string;
  amount_paid: string;
  payment_date: string;
  is_installment: boolean;
  installment_number: string;
  total_installments: string;
}

interface AddExpenseModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (
    data: IExpense | (Omit<IExpense, 'id'> & { id?: string }),
    purchase?: { amount: number; type: PurchaseType; total_installments: number }
  ) => void;
  cardId: string;
  initialValues?: Partial<IExpense> | null;
  installmentTerms: IInstallmentTerm[];
  users: IUserProfile[];
}

export function AddExpenseModal({
  visible,
  onClose,
  onSubmit,
  cardId,
  initialValues = null,
  installmentTerms = [],
  users = [],
}: AddExpenseModalProps) {
  const isEdit = Boolean(initialValues?.id);
  const [merchant_name, setMerchantName] = useState(initialValues?.merchant_name ?? '');
  const [amount_paid, setAmountPaid] = useState(
    initialValues?.amount_paid != null ? String(initialValues.amount_paid) : ''
  );
  const [payment_date, setPaymentDate] = useState(
    initialValues?.payment_date ?? ''
  );
  const [selected_user_id, setSelectedUserId] = useState<string | null>(
    initialValues?.user_id ?? null
  );
  const [is_installment, setIsInstallment] = useState(
    initialValues?.is_installment ?? false
  );
  const [installment_type, setInstallmentType] = useState<InstallmentTypeChoice>('cash_installment');
  const [selected_term_id, setSelectedTermId] = useState<string | null>(null);
  const [monthly_amortization, setMonthlyAmortization] = useState('');
  const [installment_number, setInstallmentNumber] = useState(
    initialValues?.installment_number != null
      ? String(initialValues.installment_number)
      : '1'
  );
  const [total_installments, setTotalInstallments] = useState(
    initialValues?.total_installments != null
      ? String(initialValues.total_installments)
      : '1'
  );
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [show_date_picker, setShowDatePicker] = useState(false);
  const [show_user_dropdown, setShowUserDropdown] = useState(false);
  const [show_term_dropdown, setShowTermDropdown] = useState(false);

  const termsSorted = useMemo(
    () => [...installmentTerms].sort((a, b) => a.value - b.value),
    [installmentTerms]
  );

  const selectedTerm = useMemo(
    () => termsSorted.find((t) => t.id === selected_term_id) ?? null,
    [termsSorted, selected_term_id]
  );

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selected_user_id) ?? null,
    [users, selected_user_id]
  );

  const monthlyNum = useMemo(() => {
    const n = parseFloat(monthly_amortization.replace(/,/g, ''));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [monthly_amortization]);

  const dynamicTotal = useMemo(() => {
    if (!selectedTerm || monthlyNum <= 0) return 0;
    return selectedTerm.value * monthlyNum;
  }, [selectedTerm, monthlyNum]);

  const dateForPicker = useMemo(
    () => (payment_date ? new Date(payment_date) : new Date()),
    [payment_date]
  );

  const reset = () => {
    setMerchantName(initialValues?.merchant_name ?? '');
    setAmountPaid(
      initialValues?.amount_paid != null ? String(initialValues.amount_paid) : ''
    );
    setPaymentDate(initialValues?.payment_date ?? '');
    setSelectedUserId(initialValues?.user_id ?? null);
    setIsInstallment(initialValues?.is_installment ?? false);
    setInstallmentType('cash_installment');
    setSelectedTermId(null);
    setMonthlyAmortization('');
    setInstallmentNumber(
      initialValues?.installment_number != null
        ? String(initialValues.installment_number)
        : '1'
    );
    setTotalInstallments(
      initialValues?.total_installments != null
        ? String(initialValues.total_installments)
        : '1'
    );
    setError('');
    setSuccess(false);
    setShowDatePicker(false);
    setShowUserDropdown(false);
    setShowTermDropdown(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const onDateChange = (_event: unknown, d?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (d) setPaymentDate(d.toISOString().slice(0, 10));
  };

  const handleSubmit = () => {
    setError('');
    const merchant = merchant_name.trim();
    if (!merchant) {
      setError('Merchant is required');
      return;
    }
    const dateStr = payment_date.trim();
    if (!dateStr) {
      setError('Date posted is required');
      return;
    }

    const basePayload = {
      user_id: selected_user_id ?? undefined,
      card_id: cardId,
      merchant_name: merchant,
      payment_date: dateStr,
    };

    if (is_installment) {
      if (!selected_term_id) {
        setError('Select an installment term');
        return;
      }
      if (monthlyNum <= 0) {
        setError('Monthly amortization must be greater than 0');
        return;
      }
      const totalAmount = dynamicTotal;
      const termValue = selectedTerm!.value;
      const purchaseType: PurchaseType =
        installment_type === 'purchase_covert' ? 'full_payment' : 'cash_installment';

      if (isEdit && initialValues?.id) {
        onSubmit({
          ...basePayload,
          id: initialValues.id,
          purchase_id: initialValues.purchase_id ?? `p-${Date.now()}`,
          amount_paid: monthlyNum,
          is_installment: true,
          installment_number: parseInt(installment_number, 10) || 1,
          total_installments: termValue,
        });
      } else {
        onSubmit(
          {
            ...basePayload,
            purchase_id: `p-${Date.now()}`,
            amount_paid: monthlyNum,
            is_installment: true,
            installment_number: 1,
            total_installments: termValue,
          },
          { amount: totalAmount, type: purchaseType, total_installments: termValue }
        );
      }
    } else {
      const amount = parseFloat(amount_paid);
      if (isNaN(amount) || amount <= 0) {
        setError('Amount must be a valid number greater than 0');
        return;
      }
      const instNum = parseInt(installment_number, 10) || 1;
      const totalInst = parseInt(total_installments, 10) || 1;

      if (isEdit && initialValues?.id) {
        onSubmit({
          ...basePayload,
          id: initialValues.id,
          purchase_id: initialValues.purchase_id ?? `p-${Date.now()}`,
          amount_paid: amount,
          is_installment: false,
          installment_number: Math.min(instNum, totalInst),
          total_installments: Math.max(1, totalInst),
        });
      } else {
        onSubmit({
          ...basePayload,
          purchase_id: `p-${Date.now()}`,
          amount_paid: amount,
          is_installment: false,
          installment_number: Math.min(instNum, totalInst),
          total_installments: Math.max(1, totalInst),
        });
      }
    }
    setSuccess(true);
    setTimeout(handleClose, 400);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <Pressable
        className="flex-1 justify-end bg-black/40"
        onPress={handleClose}
      >
        <Pressable
          className="bg-white rounded-t-3xl max-h-[90%] flex-1"
          onPress={() => {}}
          style={{ maxHeight: '90%' }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            className="max-h-[90%]"
          >
            <View className="w-12 h-1 bg-gray-200 rounded-full self-center mt-2 mb-4" />
            <ScrollView
              className="max-h-[85%]"
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Typography variant="title3" className="text-gray-900 mb-4">
                {isEdit ? 'Edit expense' : 'Add expense'}
              </Typography>

              {error ? (
                <View className="mb-3 p-2 rounded-lg border border-red-200 bg-red-50">
                  <Typography variant="caption" className="text-red-600">
                    {error}
                  </Typography>
                </View>
              ) : null}
              {success ? (
                <View className="mb-3 p-2 rounded-lg border border-green-200 bg-green-50">
                  <Typography variant="caption" className="text-green-700">
                    Saved.
                  </Typography>
                </View>
              ) : null}

              {/* User dropdown – whose expense */}
              <Typography variant="label" className="text-gray-700 mb-1.5">
                Whose expense
              </Typography>
              <Pressable
                onPress={() => setShowUserDropdown(true)}
                className="flex-row items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4"
              >
                <Typography
                  variant="body"
                  className={selectedUser ? 'text-gray-900' : 'text-gray-400'}
                >
                  {selectedUser ? selectedUser.display_name : 'Select user'}
                </Typography>
                <ChevronDown size={20} color="#6b7280" />
              </Pressable>

              <Input
                label="Merchant"
                value={merchant_name}
                onChangeText={setMerchantName}
                placeholder="e.g. Amazon"
                containerClassName="mb-2"
              />

              {!is_installment && (
                <Input
                  label="Amount"
                  value={amount_paid}
                  onChangeText={setAmountPaid}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  containerClassName="mb-2"
                />
              )}

              {/* Date posted – web: inline input (picker pops on tap); native: tap opens picker */}
              <Typography variant="label" className="text-gray-700 mb-1.5">
                Date posted
              </Typography>
              {isWeb ? (
                <View style={{ marginBottom: 16 }}>
                  {React.createElement('input', {
                    type: 'date',
                    value: payment_date || '',
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                      setPaymentDate(e.target.value || ''),
                    style: {
                      width: '100%',
                      padding: 14,
                      fontSize: 16,
                      border: '1px solid #e5e7eb',
                      borderRadius: 12,
                      outline: 'none',
                      color: '#111827',
                      backgroundColor: '#fff',
                    } as React.CSSProperties,
                  })}
                </View>
              ) : (
                <>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setShowDatePicker(true)}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    className="flex-row items-center bg-white border border-gray-200 rounded-xl px-4 py-3 mb-2"
                  >
                    <Calendar size={20} color="#6b7280" />
                    <Typography
                      variant="body"
                      className={payment_date.trim() ? 'text-gray-900 ml-2' : 'text-gray-400 ml-2'}
                    >
                      {formatDatePosted(payment_date) || 'Select date'}
                    </Typography>
                  </TouchableOpacity>
                  {show_date_picker && DateTimePicker && (
                    <View style={{ marginBottom: 16, alignItems: 'center' }}>
                      <DateTimePicker
                        value={dateForPicker}
                        mode="date"
                        display={Platform.OS === 'android' ? 'default' : 'spinner'}
                        onChange={onDateChange}
                        {...(Platform.OS === 'ios' && {
                          style: { height: 200 },
                          themeVariant: 'light' as const,
                        })}
                      />
                      {Platform.OS === 'ios' && (
                        <Button
                          title="Set date"
                          variant="secondary"
                          onPress={() => setShowDatePicker(false)}
                          className="mt-2"
                        />
                      )}
                    </View>
                  )}
                </>
              )}

              <View className="flex-row items-center justify-between mb-3">
                <Typography variant="body">Installment</Typography>
                <Switch
                  value={is_installment}
                  onValueChange={(v) => {
                    setIsInstallment(v);
                    if (!v) setSelectedTermId(null);
                  }}
                  trackColor={{ false: '#e5e7eb', true: '#111827' }}
                  thumbColor="#fff"
                />
              </View>

              {is_installment && (
                <>
                  <Typography variant="label" className="text-gray-700 mb-1.5">
                    Type
                  </Typography>
                  <View className="flex-row gap-2 mb-3">
                    <Pressable
                      onPress={() => setInstallmentType('purchase_covert')}
                      className={`flex-1 py-3 rounded-xl items-center border ${
                        installment_type === 'purchase_covert'
                          ? 'bg-gray-900 border-gray-900'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <Typography
                        variant="bodyBold"
                        className={
                          installment_type === 'purchase_covert'
                            ? 'text-white'
                            : 'text-gray-700'
                        }
                      >
                        Purchase covert
                      </Typography>
                    </Pressable>
                    <Pressable
                      onPress={() => setInstallmentType('cash_installment')}
                      className={`flex-1 py-3 rounded-xl items-center border ${
                        installment_type === 'cash_installment'
                          ? 'bg-gray-900 border-gray-900'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <Typography
                        variant="bodyBold"
                        className={
                          installment_type === 'cash_installment'
                            ? 'text-white'
                            : 'text-gray-700'
                        }
                      >
                        Cash installment
                      </Typography>
                    </Pressable>
                  </View>

                  {/* Installment term – dropdown */}
                  <Typography variant="label" className="text-gray-700 mb-1.5">
                    Installment term
                  </Typography>
                  <Pressable
                    onPress={() => setShowTermDropdown(true)}
                    className="flex-row items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 mb-3"
                  >
                    <Typography
                      variant="body"
                      className={selectedTerm ? 'text-gray-900' : 'text-gray-400'}
                    >
                      {selectedTerm ? selectedTerm.label : 'Select term'}
                    </Typography>
                    <ChevronDown size={20} color="#6b7280" />
                  </Pressable>
                  {termsSorted.length === 0 && (
                    <Typography variant="caption" className="text-gray-500 mb-3">
                      No terms. Add in Admin → Manage Terms.
                    </Typography>
                  )}

                  <Input
                    label="Monthly amortization"
                    value={monthly_amortization}
                    onChangeText={setMonthlyAmortization}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    containerClassName="mb-2"
                  />

                  {dynamicTotal > 0 && (
                    <View className="mb-4 p-3 rounded-xl bg-gray-100 border border-gray-200">
                      <Typography variant="label" className="text-gray-500 mb-0.5">
                        Total (term × monthly)
                      </Typography>
                      <Typography variant="title3" className="text-gray-900">
                        {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(dynamicTotal)}
                      </Typography>
                    </View>
                  )}

                  {isEdit && (
                    <>
                      <Input
                        label="Installment (current)"
                        value={installment_number}
                        onChangeText={setInstallmentNumber}
                        keyboardType="number-pad"
                        containerClassName="mb-2"
                      />
                      <Input
                        label="Total installments"
                        value={total_installments}
                        onChangeText={setTotalInstallments}
                        keyboardType="number-pad"
                        containerClassName="mb-4"
                      />
                    </>
                  )}
                </>
              )}

              <View className="flex-row gap-2 mt-2">
                <Button
                  title="Cancel"
                  variant="secondary"
                  onPress={handleClose}
                  className="flex-1"
                />
                <Button
                  title={isEdit ? 'Save' : 'Add'}
                  onPress={handleSubmit}
                  className="flex-1"
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </Pressable>
      </Pressable>

      {/* User dropdown modal */}
      <Modal
        visible={show_user_dropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowUserDropdown(false)}
      >
        <Pressable
          className="flex-1 bg-black/40 justify-end"
          onPress={() => setShowUserDropdown(false)}
        >
          <Pressable
            className="bg-white rounded-t-2xl max-h-[50%]"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="p-4 border-b border-gray-100">
              <Typography variant="title3" className="text-gray-900">
                Whose expense
              </Typography>
            </View>
            <ScrollView className="max-h-64">
              <Pressable
                className="py-3 px-5 border-b border-gray-100 active:bg-gray-50"
                onPress={() => {
                  setSelectedUserId(null);
                  setShowUserDropdown(false);
                }}
              >
                <Typography variant="body" className="text-gray-500">
                  No specific user
                </Typography>
              </Pressable>
              {users.map((user) => (
                <Pressable
                  key={user.id}
                  className="py-3 px-5 border-b border-gray-100 active:bg-gray-50"
                  onPress={() => {
                    setSelectedUserId(user.id);
                    setShowUserDropdown(false);
                  }}
                >
                  <Typography variant="body" className="text-gray-900">
                    {user.display_name}
                  </Typography>
                  <Typography variant="caption" className="text-gray-500">
                    {user.email}
                  </Typography>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Installment term dropdown modal */}
      <Modal
        visible={show_term_dropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTermDropdown(false)}
      >
        <Pressable
          className="flex-1 bg-black/40 justify-end"
          onPress={() => setShowTermDropdown(false)}
        >
          <Pressable
            className="bg-white rounded-t-2xl max-h-[50%]"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="p-4 border-b border-gray-100">
              <Typography variant="title3" className="text-gray-900">
                Installment term
              </Typography>
            </View>
            <ScrollView className="max-h-64">
              {termsSorted.map((term) => (
                <Pressable
                  key={term.id}
                  className="py-3 px-5 border-b border-gray-100 active:bg-gray-50"
                  onPress={() => {
                    setSelectedTermId(term.id);
                    setShowTermDropdown(false);
                  }}
                >
                  <Typography variant="body" className="text-gray-900">
                    {term.label}
                  </Typography>
                </Pressable>
              ))}
              {termsSorted.length === 0 && (
                <View className="p-5">
                  <Typography variant="caption" className="text-gray-500 text-center">
                    No terms. Add in Admin → Manage Terms.
                  </Typography>
                </View>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </Modal>
  );
}
