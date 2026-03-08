import React from 'react';
import { View, Pressable, ScrollView, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { User, Settings, LogOut, Shield } from 'lucide-react-native';
import { Typography } from './Common/Typography';
import { UseDatabase } from '../Hooks/UseDatabase';
import { useAuth } from '../Contexts/AuthContext';
import { useAdmin } from '../Contexts/AdminContext';
import { useNavigation } from '@react-navigation/native';

type MoreContentProps = {
  /** Called before navigating (e.g. close drawer). */
  onBeforeNavigate?: () => void;
};

export function MoreContent({ onBeforeNavigate }: MoreContentProps) {
  const { profile } = UseDatabase();
  const { signOut, refreshProfile } = useAuth();
  const { isAdmin, hasAdminRole, setAdmin } = useAdmin();
  const navigation = useNavigation();

  // Refresh profile when this screen is shown so full name and email stay in sync
  useFocusEffect(
    React.useCallback(() => {
      refreshProfile();
    }, [refreshProfile])
  );

  const navigateTo = (route: 'Main' | 'Admin') => {
    onBeforeNavigate?.();
    navigation.getParent()?.navigate(route as never);
  };

  const openProfile = () => {
    onBeforeNavigate?.();
    (navigation as { navigate: (name: string) => void }).navigate('Profile');
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      className="bg-white flex-1"
      showsVerticalScrollIndicator={false}
    >
      {/* User full name and email at top */}
      <View className="px-5 pt-4 pb-6 border-b border-gray-100">
        <View className="flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center">
            <User size={24} color="#6b7280" />
          </View>
          <View className="flex-1 min-w-0">
            <Typography variant="label" className="text-gray-500 mb-0.5">
              Full name
            </Typography>
            <Typography variant="bodyBold" className="text-gray-900" numberOfLines={1}>
              {profile?.display_name ?? 'Guest'}
            </Typography>
            <Typography variant="label" className="text-gray-500 mt-2 mb-0.5">
              Email
            </Typography>
            <Typography variant="body" className="text-gray-700" numberOfLines={1}>
              {profile?.email ?? 'Sign in to sync'}
            </Typography>
            {profile ? (
              <Typography variant="caption" className="text-gray-500 mt-1">
                {profile.base_currency}
              </Typography>
            ) : null}
          </View>
        </View>
      </View>

      {/* Menu items - each in its own container */}
      <View className="px-5 py-4 gap-3 flex-1">
        <View className="rounded-xl bg-gray-100 overflow-hidden">
          <Pressable
            className="flex-row items-center gap-3 px-4 py-3.5 active:bg-gray-200"
            onPress={openProfile}
          >
            <User size={22} color="#6b7280" />
            <Typography variant="body">Profile</Typography>
          </Pressable>
        </View>

        <View className="rounded-xl bg-gray-100 overflow-hidden">
          <Pressable
            className="flex-row items-center gap-3 px-4 py-3.5 active:bg-gray-200"
            onPress={() => navigateTo('Main')}
          >
            <Settings size={22} color="#6b7280" />
            <Typography variant="body">Settings</Typography>
          </Pressable>
        </View>

        {hasAdminRole && (
          <View className="rounded-xl bg-gray-100 overflow-hidden">
            <View className="flex-row items-center justify-between px-4 py-3.5">
              <View className="flex-row items-center gap-3">
                <Shield size={22} color="#6b7280" />
                <Typography variant="body">Admin Mode</Typography>
              </View>
              <Switch
                value={isAdmin}
                onValueChange={(value) => {
                  setAdmin(value);
                  onBeforeNavigate?.();
                }}
                trackColor={{ false: '#e5e7eb', true: '#111827' }}
                thumbColor="#fff"
              />
            </View>
          </View>
        )}

        {isAdmin && (
          <View className="rounded-xl bg-gray-100 overflow-hidden">
            <Pressable
              className="flex-row items-center gap-3 px-4 py-3.5 active:bg-gray-200"
              onPress={() => navigateTo('Admin')}
            >
              <Shield size={22} color="#1e293b" />
              <Typography variant="body" className="text-gray-900 font-medium">
                Admin – Expense entry & terms
              </Typography>
            </Pressable>
          </View>
        )}

        <View className="rounded-xl bg-red-50 overflow-hidden border border-red-200">
          <Pressable
            className="flex-row items-center gap-3 px-4 py-3.5 active:bg-red-100"
            onPress={() => signOut()}
          >
            <LogOut size={22} color="#dc2626" />
            <Typography variant="body" className="text-red-600 font-medium">
              Log out
            </Typography>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
