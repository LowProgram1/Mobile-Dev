import React, { useMemo, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { useRoute, useNavigation, RouteProp, useFocusEffect } from '@react-navigation/native';
import { Typography } from '../Components/Common/Typography';
import { CreditCardVirtual } from '../Components/Cards/CreditCardVirtual';
import { Card } from '../Components/Common/Card';
import { ExpenseItem } from '../Components/Expenses/ExpenseItem';
import { AddExpenseModal } from '../Components/Expenses/AddExpenseModal';
import { FAB } from '../Components/Common/FAB';
import { UseDatabase } from '../Hooks/UseDatabase';
import { UseCardCalculations } from '../Hooks/UseCalculations';
import { CalculationService } from '../Services/CalculationService';
import { useHeaderOptions } from '../Contexts/HeaderContext';
import { generateUuid } from '../lib/supabaseMutations';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IExpense } from '../Interfaces/IExpense';

type CardDetailParams = { card: ICreditCard };

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getSectionLabel(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

export function CardDetailScreen() {
  const route = useRoute<RouteProp<{ CardDetail: CardDetailParams }, 'CardDetail'>>();
  const navigation = useNavigation();
  const card = route.params?.card;
  const { setHeaderOptions } = useHeaderOptions();
  const {
    users,
    purchases,
    expenses,
    addExpense,
    addPurchase,
    updateExpense,
    removeExpense,
    installmentTerms,
  } = UseDatabase();

  useFocusEffect(
    React.useCallback(() => {
      setHeaderOptions({ canGoBack: true, title: 'Card Detail', onGoBack: () => navigation.goBack() });
    }, [setHeaderOptions, navigation])
  );
  const { outstanding, monthlyDue, availableCredit } = UseCardCalculations(
    card ?? null,
    purchases
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState<IExpense | null>(null);
  const [feedback, setFeedback] = useState<'success' | 'error' | null>(null);

  const displayExpenses = useMemo(() => {
    return card ? CalculationService.getExpensesByCard(expenses, card.id) : [];
  }, [card, expenses]);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthlySumForCard = useMemo(
    () =>
      card
        ? CalculationService.getMonthlyExpensesForCard(
            expenses,
            card.id,
            currentMonth,
            currentYear
          )
        : 0,
    [card, expenses, currentMonth, currentYear]
  );

  const groupedByDate = useMemo(() => {
    const sorted = [...displayExpenses].sort(
      (a, b) =>
        new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime()
    );
    const map = new Map<string, IExpense[]>();
    for (const expense of sorted) {
      const key = expense.payment_date;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(expense);
    }
    return Array.from(map.entries()).map(([date, items]) => ({
      date,
      label: getSectionLabel(date),
      items,
    }));
  }, [displayExpenses]);

  const handleExpenseSubmit = (
    data: IExpense | (Omit<IExpense, 'id'> & { id?: string }),
    purchase?: { amount: number; type: import('../Interfaces/IPurchase').PurchaseType; total_installments: number }
  ) => {
    if (purchase && !('id' in data && data.id)) {
      const purchaseId = generateUuid();
      addPurchase({
        id: purchaseId,
        card_id: card!.id,
        description: (data as IExpense).merchant_name,
        amount: purchase.amount,
        category: 'Uncategorized',
        purchase_date: (data as IExpense).payment_date,
        type: purchase.type,
        total_installments: purchase.total_installments,
        current_installment: 1,
        interest_rate: 0,
      });
      addExpense({
        ...data,
        id: generateUuid(),
        purchase_id: purchaseId,
        card_id: card!.id,
      } as IExpense);
    } else if ('id' in data && data.id) {
      updateExpense(data.id, data);
    } else {
      addExpense({
        ...data,
        id: generateUuid(),
        purchase_id: (data as IExpense).purchase_id ?? generateUuid(),
      } as IExpense);
    }
    setFeedback('success');
    setTimeout(() => setFeedback(null), 2000);
  };

  const handleEditExpense = (expense: IExpense) => {
    setEditingExpense(expense);
    setModalVisible(true);
  };

  const handleDeleteExpense = (expense: IExpense) => {
    removeExpense(expense.id);
    setFeedback('success');
    setTimeout(() => setFeedback(null), 2000);
  };

  const handleMarkPaidExpense = (expense: IExpense) => {
    if (
      expense.is_installment &&
      expense.installment_number < expense.total_installments
    ) {
      updateExpense(expense.id, {
        ...expense,
        installment_number: expense.installment_number + 1,
      });
      setFeedback('success');
      setTimeout(() => setFeedback(null), 2000);
    }
  };

  const handleOpenAddExpense = () => {
    setEditingExpense(null);
    setModalVisible(true);
  };

  if (!card) {
    return (
      <View className="flex-1 bg-[#f5f5f7] items-center justify-center">
        <Typography variant="body">No card selected.</Typography>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-4 pb-4">
          {feedback === 'success' && (
            <View className="mb-3 p-2 rounded-lg border border-green-200 bg-green-50">
              <Typography variant="caption" className="text-green-700">
                Saved.
              </Typography>
            </View>
          )}

          <CreditCardVirtual card={card} className="mb-5" />
          <Card className="p-5 mb-4">
            <View className="flex-row justify-between py-3 border-b border-gray-100">
              <Typography variant="body">Outstanding</Typography>
              <Typography variant="bodyBold">{formatCurrency(outstanding)}</Typography>
            </View>
            <View className="flex-row justify-between py-3 border-b border-gray-100">
              <Typography variant="body">Monthly due</Typography>
              <Typography variant="bodyBold">{formatCurrency(monthlyDue)}</Typography>
            </View>
            <View className="flex-row justify-between py-3 border-b border-gray-100">
              <Typography variant="body">Available credit</Typography>
              <Typography variant="bodyBold">{formatCurrency(availableCredit)}</Typography>
            </View>
            <View className="flex-row justify-between py-3">
              <Typography variant="body">This month</Typography>
              <Typography variant="bodyBold">{formatCurrency(monthlySumForCard)}</Typography>
            </View>
          </Card>

          <Typography variant="title3" className="text-gray-900 mb-2">
            Expenses
          </Typography>
          <Typography variant="caption" className="text-gray-500 mb-3">
            Long-press a row to Edit or Delete
          </Typography>
          <Card className="overflow-hidden">
            {groupedByDate.length === 0 ? (
              <View className="p-5">
                <Typography variant="body" className="text-gray-500 text-center">
                  No expenses yet
                </Typography>
              </View>
            ) : (
              groupedByDate.map(({ date, label, items }) => (
                <View
                  key={date}
                  className="border-b border-gray-100 last:border-b-0"
                >
                  <View className="px-4 pt-3 pb-1">
                    <Typography variant="label" className="text-gray-500">
                      {label}
                    </Typography>
                  </View>
                  {items.map((expense) => (
                    <ExpenseItem
                      key={expense.id}
                      expense={expense}
                      onEdit={handleEditExpense}
                      onDelete={handleDeleteExpense}
                      onMarkPaid={handleMarkPaidExpense}
                    />
                  ))}
                </View>
              ))
            )}
          </Card>
        </View>
      </ScrollView>

      <FAB onPress={handleOpenAddExpense} />

      <AddExpenseModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingExpense(null);
        }}
        onSubmit={handleExpenseSubmit}
        cardId={card.id}
        initialValues={editingExpense}
        installmentTerms={installmentTerms}
        users={users}
      />
    </View>
  );
}
