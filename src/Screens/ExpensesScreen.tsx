import React, { useMemo } from 'react';
import { View, ScrollView, SafeAreaView } from 'react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { ExpenseRow } from '../Components/Expenses/ExpenseRow';
import { CalculationService } from '../Services/CalculationService';
import { UseDatabase } from '../Hooks/UseDatabase';
import type { IExpense } from '../Interfaces/IExpense';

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
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });
}

export function ExpensesScreen() {
  const { expenses } = UseDatabase();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthlyTotal = useMemo(
    () =>
      CalculationService.getMonthlyExpenses(
        expenses,
        currentMonth,
        currentYear
      ),
    [expenses, currentMonth, currentYear]
  );

  const groupedByDate = useMemo(() => {
    const thisMonthExpenses = expenses.filter((e) => {
      const d = new Date(e.payment_date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const map = new Map<string, IExpense[]>();
    const sorted = [...thisMonthExpenses].sort(
      (a, b) =>
        new Date(b.payment_date).getTime() -
        new Date(a.payment_date).getTime()
    );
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
  }, [expenses, currentMonth, currentYear]);

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-6 pb-4">
          <Typography variant="label" className="text-gray-500 mb-1">
            This month
          </Typography>
          <Typography variant="hero" className="text-gray-900">
            {formatCurrency(monthlyTotal)}
          </Typography>
          <Typography variant="caption" className="mt-0.5">
            {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Typography>
        </View>

        <View className="px-5">
          <Card className="overflow-hidden">
            {groupedByDate.map(({ date, label, items }) => (
              <View key={date} className="border-b border-gray-100 last:border-b-0">
                <View className="px-4 pt-3 pb-1">
                  <Typography variant="label" className="text-gray-500">
                    {label}
                  </Typography>
                </View>
                {items.map((expense) => (
                  <ExpenseRow key={expense.id} expense={expense} />
                ))}
              </View>
            ))}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
