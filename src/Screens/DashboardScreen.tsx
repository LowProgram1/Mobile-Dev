import React, { useMemo } from 'react';
import { View, ScrollView, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { SpendingPieChart } from '../Components/Dashboard/SpendingPieChart';
import { ExpenseRowReadOnly } from '../Components/Expenses/ExpenseRowReadOnly';
import { UseDatabase } from '../Hooks/UseDatabase';
import { CalculationService } from '../Services/CalculationService';
import { useHeaderOptions } from '../Contexts/HeaderContext';
import { useAdmin } from '../Contexts/AdminContext';

function formatCurrency(value: number, currency = 'PHP'): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency,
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

export function DashboardScreen() {
  const { setHeaderOptions } = useHeaderOptions();
  const { isAdmin } = useAdmin();
  const { profile, users, cards, purchases, expenses } = UseDatabase();

  useFocusEffect(
    React.useCallback(() => {
      setHeaderOptions({ canGoBack: false, title: 'Dashboard' });
    }, [setHeaderOptions])
  );

  const globalStats = useMemo(
    () => CalculationService.getGlobalStats(users, cards, purchases),
    [users, cards, purchases]
  );

  const spendingDistribution = useMemo(
    () => CalculationService.getSpendingDistribution(purchases, expenses),
    [purchases, expenses]
  );

  const currentUserId = profile?.id ?? users[0]?.id ?? '';
  const userExpenses = useMemo(() => {
    if (isAdmin || !currentUserId) return [];
    return CalculationService.getExpensesByUserId(expenses, currentUserId, cards);
  }, [isAdmin, currentUserId, expenses, cards]);

  const userExpensesGroupedByDate = useMemo(() => {
    const sorted = [...userExpenses].sort(
      (a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime()
    );
    const map = new Map<string, typeof sorted>();
    for (const e of sorted) {
      const key = e.payment_date;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return Array.from(map.entries()).map(([date, items]) => ({
      date,
      label: getSectionLabel(date),
      items,
    }));
  }, [userExpenses]);

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-6 pb-4">
          <Card className="p-6 items-center justify-center">
            <Typography
              variant="label"
              className="text-gray-500 mb-1"
              style={{ textAlign: 'center' }}
            >
              {isAdmin ? 'Total Debt' : 'Outstanding balance'}
            </Typography>
            <Typography
              variant="hero"
              className="text-gray-900 mt-1"
              style={{ textAlign: 'center' }}
            >
              {formatCurrency(globalStats.totalDebt)}
            </Typography>
            <Typography
              variant="caption"
              className="mt-0.5 text-gray-500"
              style={{ textAlign: 'center' }}
            >
              {isAdmin ? 'Across all cards' : 'Your total balance due'}
            </Typography>
          </Card>
        </View>

        {!isAdmin && userExpenses.length > 0 && (
          <View className="px-5 mb-6">
            <Typography variant="title3" className="text-gray-900 mb-2">
              Your expenses
            </Typography>
            <Card className="overflow-hidden">
              {userExpensesGroupedByDate.map(({ date, label, items }) => (
                <View key={date}>
                  <View className="px-4 pt-3 pb-1 bg-gray-50">
                    <Typography variant="label" className="text-gray-500">
                      {label}
                    </Typography>
                  </View>
                  {items.map((expense) => (
                    <ExpenseRowReadOnly key={expense.id} expense={expense} />
                  ))}
                </View>
              ))}
            </Card>
          </View>
        )}

        {isAdmin && (
          <>
            <View className="px-5 pb-4">
              <Card className="p-6 items-center justify-center">
                <Typography
                  variant="label"
                  className="text-gray-500 mb-1"
                  style={{ textAlign: 'center' }}
                >
                  Users
                </Typography>
                <Typography
                  variant="hero"
                  className="text-gray-900 mt-1"
                  style={{ textAlign: 'center' }}
                >
                  {globalStats.totalUsers}
                </Typography>
                <Typography
                  variant="caption"
                  className="mt-0.5 text-gray-500"
                  style={{ textAlign: 'center' }}
                >
                  Tracked in the app
                </Typography>
              </Card>
            </View>

            <View className="px-5 mb-6">
              <Typography variant="title3" className="mb-3 text-gray-900">
                Spending Distribution
              </Typography>
              <Card className="p-5 items-center">
                <SpendingPieChart distribution={spendingDistribution} />
              </Card>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
