import React from 'react';
import { View, Pressable } from 'react-native';
import {
  DrawerContentScrollView,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { User, Settings, LogOut } from 'lucide-react-native';
import { Typography } from '../Common/Typography';
import { UseDatabase } from '../../Hooks/UseDatabase';

export function SideMenu(props: DrawerContentComponentProps) {
  const { profile } = UseDatabase();

  return (
    <DrawerContentScrollView
      contentContainerStyle={{ flex: 1 }}
      className="bg-white"
    >
      {/* Sidebar header: User profile */}
      <View className="px-5 pt-4 pb-6 border-b border-gray-100">
        <View className="flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center">
            <User size={24} color="#6b7280" />
          </View>
          <View className="flex-1">
            <Typography variant="bodyBold" className="text-gray-900">
              {profile?.display_name ?? 'Guest'}
            </Typography>
            <Typography variant="caption" className="text-gray-500">
              {profile?.email ?? 'Sign in to sync'}
            </Typography>
            {profile ? (
              <Typography variant="caption" className="text-gray-500 mt-0.5">
                {profile.base_currency}
              </Typography>
            ) : null}
          </View>
        </View>
      </View>

      {/* Menu items */}
      <View className="py-2 flex-1">
        <Pressable
          className="flex-row items-center gap-3 px-5 py-3 active:bg-gray-50"
          onPress={() => props.navigation.navigate('Main')}
        >
          <User size={22} color="#6b7280" />
          <Typography variant="body">Profile</Typography>
        </Pressable>
        <Pressable
          className="flex-row items-center gap-3 px-5 py-3 active:bg-gray-50"
          onPress={() => props.navigation.navigate('Main')}
        >
          <Settings size={22} color="#6b7280" />
          <Typography variant="body">Settings</Typography>
        </Pressable>
      </View>

      <View className="border-t border-gray-100 px-5 py-4">
        <Pressable
          className="flex-row items-center gap-3 py-2 active:opacity-70"
          onPress={() => {}}
        >
          <LogOut size={22} color="#6b7280" />
          <Typography variant="body" className="text-gray-600">
            Log out
          </Typography>
        </Pressable>
      </View>
    </DrawerContentScrollView>
  );
}
