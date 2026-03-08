import React, { useMemo } from 'react';
import { View, ScrollView } from 'react-native';
import { useRoute, useNavigation, RouteProp, useFocusEffect } from '@react-navigation/native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { ExpenseRow } from '../Components/Expenses/ExpenseRow';
import { UseDatabase } from '../Hooks/UseDatabase';
import { CalculationService } from '../Services/CalculationService';
import { useHeaderOptions } from '../Contexts/HeaderContext';
import type { IUserProfile } from '../Interfaces/IUserProfile';
import type { IExpense } from '../Interfaces/IExpense';

type UserDetailParams = { user: IUserProfile };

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

export function UserDetailScreen() {
  const route = useRoute<RouteProp<{ UserDetail: UserDetailParams }, 'UserDetail'>>();
  const navigation = useNavigation();
  const user = route.params?.user;
  const { setHeaderOptions } = useHeaderOptions();
  const { cards, purchases, expenses } = UseDatabase();

  useFocusEffect(
    React.useCallback(() => {
      setHeaderOptions({ canGoBack: true, title: 'User Detail', onGoBack: () => navigation.goBack() });
    }, [setHeaderOptions, navigation])
  );

  const userExpenses = useMemo(() => {
    if (!user) return [];
    return CalculationService.getExpensesByUserId(expenses, user.id, cards);
  }, [user, expenses, cards]);

  const globalOutstanding = useMemo(() => {
    if (!user) return 0;
    return CalculationService.getUserTotalDebt(user.id, cards, purchases);
  }, [user, cards, purchases]);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthlySpend = useMemo(
    () =>
      user
        ? CalculationService.getMonthlyExpensesForUser(
            expenses,
            user.id,
            currentMonth,
            currentYear,
            cards
          )
        : 0,
    [user, expenses, currentMonth, currentYear, cards]
  );

  const budgetProgress = user
    ? Math.min(100, (monthlySpend / (user.monthly_budget_goal || 1)) * 100)
    : 0;

  const groupedByDate = useMemo(() => {
    const sorted = [...userExpenses].sort(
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
  }, [userExpenses]);

  if (!user) {
    return (
      <View className="flex-1 bg-[#f5f5f7] items-center justify-center">
        <Typography variant="body">No user selected.</Typography>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-[#f5f5f7]"
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="px-5 pt-4 pb-4">
        {/* Profile header */}
        <Card className="p-5 mb-4">
          <Typography variant="title3" className="text-gray-900 mb-1">
            {user.display_name}
          </Typography>
          <Typography variant="body" className="text-gray-600">
            {user.email}
          </Typography>
          <Typography variant="caption" className="text-gray-500 mt-1">
            Base currency: {user.base_currency}
          </Typography>
        </Card>

        {/* Aggregate stats */}
        <Card className="p-5 mb-4">
          <Typography variant="label" className="text-gray-500 mb-2">
            Global outstanding balance
          </Typography>
          <Typography variant="hero" className="text-gray-900">
            {formatCurrency(globalOutstanding)}
          </Typography>

          <View className="mt-4 pt-4 border-t border-gray-100">
            <Typography variant="label" className="text-gray-500 mb-1">
              Monthly budget progress
            </Typography>
            <View className="flex-row justify-between items-center mb-2">
              <Typography variant="body">
                {formatCurrency(monthlySpend)} / {formatCurrency(user.monthly_budget_goal || 0)}
              </Typography>
              <Typography variant="bodyBold">
                {budgetProgress.toFixed(0)}%
              </Typography>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <View
                className={`h-full rounded-full ${budgetProgress >= 100 ? 'bg-red-500' : 'bg-gray-900'}`}
                style={{ width: `${Math.min(100, budgetProgress)}%` }}
              />
            </View>
          </View>
        </Card>

        {/* Expense feed */}
        <Typography variant="title3" className="text-gray-900 mb-2">
          All expenses
        </Typography>
        <Typography variant="caption" className="text-gray-500 mb-3">
          Across all cards for this user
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
                  <ExpenseRow key={expense.id} expense={expense} />
                ))}
              </View>
            ))
          )}
        </Card>
      </View>
    </ScrollView>
  );
}
