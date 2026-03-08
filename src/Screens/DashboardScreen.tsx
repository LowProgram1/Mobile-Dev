import React, { useEffect, useMemo } from 'react';
import { View, ScrollView, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { SummaryWidget } from '../Components/Dashboard/SummaryWidget';
import { SpendingPieChart } from '../Components/Dashboard/SpendingPieChart';
import { UseDatabase } from '../Hooks/UseDatabase';
import { CalculationService } from '../Services/CalculationService';
import { useHeaderOptions } from '../Contexts/HeaderContext';

function formatCurrency(value: number, currency = 'PHP'): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function DashboardScreen() {
  const { setHeaderOptions } = useHeaderOptions();
  const { users, cards, purchases, expenses } = UseDatabase();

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

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-6 pb-4">
          <Typography variant="label" className="text-gray-500 mb-1">
            Total Debt
          </Typography>
          <SummaryWidget
            label=""
            value={formatCurrency(globalStats.totalDebt)}
            sublabel="Across all cards"
          />
        </View>

        <View className="px-5 mb-4">
          <Typography variant="label" className="text-gray-500 mb-1">
            Users
          </Typography>
          <SummaryWidget
            label=""
            value={String(globalStats.totalUsers)}
            sublabel="Tracked in the app"
          />
        </View>

        <View className="px-5 mb-6">
          <Typography variant="title3" className="mb-3 text-gray-900">
            Spending Distribution
          </Typography>
          <Card className="p-5 items-center">
            <SpendingPieChart distribution={spendingDistribution} />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
