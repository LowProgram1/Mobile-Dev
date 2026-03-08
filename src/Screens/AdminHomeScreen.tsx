import React from 'react';
import { View, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarClock, CreditCard } from 'lucide-react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import type { AdminStackParamList } from '../Navigation/AdminStack';

type Nav = NativeStackNavigationProp<AdminStackParamList, 'AdminHome'>;

export function AdminHomeScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Typography variant="title3" className="text-gray-900 mb-2">
          Admin
        </Typography>
        <Typography variant="caption" className="text-gray-500 mb-6">
          Expense entry and installment terms.
        </Typography>

        <Pressable
          onPress={() => navigation.navigate('ManageTerms')}
          className="mb-4"
        >
          <Card className="p-5 flex-row items-center active:opacity-90">
            <View className="w-12 h-12 rounded-xl bg-slate-100 items-center justify-center mr-4">
              <CalendarClock size={24} color="#1e293b" />
            </View>
            <View className="flex-1">
              <Typography variant="bodyBold" className="text-gray-900">
                Manage Installment Terms
              </Typography>
              <Typography variant="caption" className="text-gray-500 mt-0.5">
                Add or remove terms (e.g. 3, 6, 12 months)
              </Typography>
            </View>
          </Card>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('AddExpense')}
          className="mb-4"
        >
          <Card className="p-5 flex-row items-center active:opacity-90">
            <View className="w-12 h-12 rounded-xl bg-slate-100 items-center justify-center mr-4">
              <CreditCard size={24} color="#1e293b" />
            </View>
            <View className="flex-1">
              <Typography variant="bodyBold" className="text-gray-900">
                Add expense (assign to user)
              </Typography>
              <Typography variant="caption" className="text-gray-500 mt-0.5">
                Select user, card, type (FP/CI/PC) and assign
              </Typography>
            </View>
          </Card>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
