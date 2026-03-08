import React from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Users, Menu } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { DashboardScreen } from '../Screens/DashboardScreen';
import { CardDetailScreen } from '../Screens/CardDetailScreen';
import { CardsScreen } from '../Screens/CardsScreen';
import { UserListScreen } from '../Screens/UserListScreen';
import { UserDetailScreen } from '../Screens/UserDetailScreen';
import { MoreScreen } from '../Screens/MoreScreen';
import { ProfileScreen } from '../Screens/ProfileScreen';
import { useAdmin } from '../Contexts/AdminContext';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IUserProfile } from '../Interfaces/IUserProfile';

export type TabParamList = {
  DashboardStack: undefined;
  CardsStack: undefined;
  UsersStack: undefined;
  MoreStack: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
};

export type CardsStackParamList = {
  Cards: undefined;
  CardDetail: { card: ICreditCard };
};

export type UserStackParamList = {
  UserList: undefined;
  UserDetail: { user: IUserProfile };
};

export type MoreStackParamList = {
  More: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();
const DashboardStack = createNativeStackNavigator<DashboardStackParamList>();
const CardsStack = createNativeStackNavigator<CardsStackParamList>();
const UserStack = createNativeStackNavigator<UserStackParamList>();
const MoreStack = createNativeStackNavigator<MoreStackParamList>();

function UserStackScreen() {
  return (
    <UserStack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}
    >
      <UserStack.Screen name="UserList" component={UserListScreen} />
      <UserStack.Screen name="UserDetail" component={UserDetailScreen} />
    </UserStack.Navigator>
  );
}

function DashboardStackScreen() {
  return (
    <DashboardStack.Navigator screenOptions={{ headerShown: false }}>
      <DashboardStack.Screen name="Dashboard" component={DashboardScreen} />
    </DashboardStack.Navigator>
  );
}

function CardsStackScreen() {
  return (
    <CardsStack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}
    >
      <CardsStack.Screen name="Cards" component={CardsScreen} />
      <CardsStack.Screen name="CardDetail" component={CardDetailScreen} />
    </CardsStack.Navigator>
  );
}

function MoreStackScreen() {
  return (
    <MoreStack.Navigator screenOptions={{ headerShown: false }}>
      <MoreStack.Screen name="More" component={MoreScreen} />
      <MoreStack.Screen name="Profile" component={ProfileScreen} />
    </MoreStack.Navigator>
  );
}

const LABELS: Record<string, string> = {
  DashboardStack: 'Dashboard',
  CardsStack: 'Cards',
  UsersStack: 'Users',
  MoreStack: 'More',
};

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const paddingBottom = Math.max(insets.bottom, 8);

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: '#f4f4f5',
        borderTopWidth: 1,
        borderTopColor: '#e4e4e7',
        paddingTop: 10,
        paddingBottom,
        minHeight: 56 + paddingBottom,
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const color = focused ? '#111827' : '#9ca3af';
        const label = (options.tabBarLabel as string) ?? LABELS[route.name] ?? route.name;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        const renderIcon = options.tabBarIcon;
        const iconSize = 24;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={focused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            onLongPress={onLongPress}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
              marginHorizontal: 4,
              marginTop: 4,
              borderRadius: 10,
              backgroundColor: focused ? 'rgba(0,0,0,0.08)' : pressed ? 'rgba(0,0,0,0.04)' : 'transparent',
            })}
          >
            {renderIcon ? (
              <View style={{ marginBottom: 4 }}>
                {renderIcon({ focused, color, size: iconSize })}
              </View>
            ) : null}
            <Text
              numberOfLines={1}
              style={{
                color,
                fontSize: 12,
                fontWeight: focused ? '600' : '500',
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface TabNavigatorProps {}

export function TabNavigator(_props: TabNavigatorProps) {
  const { isAdmin } = useAdmin();
  const insets = useSafeAreaInsets();
  const tabBarPaddingBottom = Math.max(insets.bottom, 8);

  const screenOptions = {
    headerShown: false,
    tabBarShowLabel: true,
    tabBarLabelPosition: 'below-icon' as const,
    tabBarActiveTintColor: '#111827',
    tabBarInactiveTintColor: '#9ca3af',
    tabBarStyle: {
      backgroundColor: '#fff',
      borderTopColor: '#f3f4f6',
      paddingTop: 10,
      paddingBottom: tabBarPaddingBottom,
      minHeight: 60 + tabBarPaddingBottom,
    },
    tabBarLabelStyle: { fontSize: 12, fontWeight: '500' as const, marginTop: 4 },
    tabBarItemStyle: { paddingVertical: 6 },
    tabBarLabel: ({ color, children }: { focused: boolean; color: string; children: string }) => (
      <Text
        numberOfLines={1}
        style={{
          color,
          fontSize: 12,
          fontWeight: '500' as const,
          marginTop: 4,
        }}
      >
        {children}
      </Text>
    ),
  };

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={screenOptions}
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
      {isAdmin && (
        <Tab.Screen
          name="CardsStack"
          component={CardsStackScreen}
          options={{
            tabBarLabel: 'Cards',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="card-outline" size={size} color={color} />
            ),
          }}
        />
      )}
      {isAdmin && (
        <Tab.Screen
          name="UsersStack"
          component={UserStackScreen}
          options={{
            tabBarLabel: 'Users',
            tabBarIcon: ({ color, size }) => (
              <Users size={size} color={color} />
            ),
          }}
        />
      )}
      <Tab.Screen
        name="MoreStack"
        component={MoreStackScreen}
        options={{
          tabBarLabel: 'More',
          tabBarIcon: ({ color, size }) => (
            <Menu size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
