import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminHeader } from '../Components/Navigation/AdminHeader';
import { AdminHomeScreen } from '../Screens/AdminHomeScreen';
import { ManageTermsScreen } from '../Screens/ManageTermsScreen';
import { AddExpenseScreen } from '../Screens/AddExpenseScreen';

export type AdminStackParamList = {
  AdminHome: undefined;
  ManageTerms: undefined;
  AddExpense: undefined;
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

export function AdminStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
        header: ({ route, navigation }) => (
          <AdminHeader
            title={
              route.name === 'AdminHome'
                ? 'Admin'
                : route.name === 'ManageTerms'
                  ? 'Installment Terms'
                  : 'Add expense'
            }
            canGoBack={navigation.canGoBack()}
          />
        ),
      }}
    >
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
      <Stack.Screen name="ManageTerms" component={ManageTermsScreen} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
    </Stack.Navigator>
  );
}
