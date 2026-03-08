import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DrawerActions } from '@react-navigation/native';
import { Pressable } from 'react-native';
import { Menu } from 'lucide-react-native';
import { DashboardScreen } from '../Screens/DashboardScreen';
import { ProfileScreen } from '../Screens/ProfileScreen';
import { CardDetailScreen } from '../Screens/CardDetailScreen';
import { ExpensesScreen } from '../Screens/ExpensesScreen';
import type { ICreditCard } from '../Interfaces/ICreditCard';

export type TabParamList = {
  DashboardStack: undefined;
  Expenses: undefined;
  Profile: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
  CardDetail: { card: ICreditCard };
};

const Tab = createBottomTabNavigator<TabParamList>();
const DashboardStack = createNativeStackNavigator<DashboardStackParamList>();

function DashboardStackScreen() {
  return (
    <DashboardStack.Navigator
      screenOptions={({ navigation }) => ({
        headerShown: true,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: '#f5f5f7' },
        headerTitle: '',
        headerLeft: () => (
          <Pressable
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            className="ml-4 p-2 -ml-1"
            hitSlop={12}
          >
            <Menu size={24} color="#111827" />
          </Pressable>
        ),
      })}
    >
      <DashboardStack.Screen name="Dashboard" component={DashboardScreen} />
      <DashboardStack.Screen
        name="CardDetail"
        component={CardDetailScreen}
        options={{ headerShown: false }}
      />
    </DashboardStack.Navigator>
  );
}

export function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#111827',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: '#f3f4f6' },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
      }}
    >
      <Tab.Screen
        name="DashboardStack"
        component={DashboardStackScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Expenses"
        component={ExpensesScreen}
        options={{
          tabBarLabel: 'Expenses',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="receipt-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
