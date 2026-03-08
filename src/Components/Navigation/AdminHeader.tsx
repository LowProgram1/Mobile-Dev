import React from 'react';
import { View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Menu, ArrowLeft } from 'lucide-react-native';
import { Typography } from '../Common/Typography';

const ADMIN_HEADER_BG = '#1e293b';

interface AdminHeaderProps {
  title: string;
  canGoBack?: boolean;
}

export function AdminHeader({ title, canGoBack = false }: AdminHeaderProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View
      className="border-b border-slate-600/50"
      style={{
        paddingTop: insets.top,
        backgroundColor: ADMIN_HEADER_BG,
      }}
    >
      <View className="flex-row items-center h-12 px-2">
        {canGoBack ? (
          <Pressable
            onPress={() => navigation.goBack()}
            className="p-2 -ml-1 rounded-full active:bg-slate-600/50"
            hitSlop={12}
          >
            <ArrowLeft size={24} color="#f8fafc" />
          </Pressable>
        ) : (
          <Pressable
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            className="p-2 -ml-1 rounded-full active:bg-slate-600/50"
            hitSlop={12}
          >
            <Menu size={24} color="#f8fafc" />
          </Pressable>
        )}
        <Typography
          variant="title3"
          className="text-slate-100 flex-1 ml-2"
          numberOfLines={1}
        >
          {title}
        </Typography>
      </View>
    </View>
  );
}
