import React from 'react';
import { View, SafeAreaView } from 'react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { UseDatabase } from '../Hooks/UseDatabase';

export function ProfileScreen() {
  const { profile } = UseDatabase();

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <View className="px-5 pt-6">
        <Typography variant="title2" className="mb-4 text-gray-900">
          Profile
        </Typography>
        <Card className="p-5">
          {profile ? (
            <>
              <Typography variant="bodyBold">{profile.display_name}</Typography>
              <Typography variant="caption" className="mt-1">
                {profile.email}
              </Typography>
              <Typography variant="caption" className="mt-2">
                Currency: {profile.base_currency} · Budget goal:{' '}
                {profile.monthly_budget_goal}
              </Typography>
            </>
          ) : (
            <Typography variant="body" className="text-gray-500">
              Sign in to see your profile. (Supabase auth coming soon.)
            </Typography>
          )}
        </Card>
      </View>
    </SafeAreaView>
  );
}
