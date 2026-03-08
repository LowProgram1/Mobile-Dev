import React from 'react';
import { View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { Typography } from '../Common/Typography';
import { useHeaderOptions } from '../../Contexts/HeaderContext';
import { useNavigation } from '@react-navigation/native';

const NAVY = '#001f3f';
const APP_NAME = 'CC Tracker';

const TAB_TITLES: Record<string, string> = {
  DashboardStack: 'Dashboard',
  Dashboard: 'Dashboard',
  CardsStack: 'Cards',
  Cards: 'Cards',
  CardDetail: 'Card Details',
  UsersStack: 'Users',
  UserList: 'Users',
  UserDetail: 'User Details',
  MoreStack: 'More',
  More: 'More',
  Profile: 'Profile',
};

interface HeaderProps {
  title?: string;
}

export function Header({ title: titleProp }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { headerOptions } = useHeaderOptions();

  const canGoBack = headerOptions?.canGoBack ?? false;
  const resolvedTitle =
    titleProp ??
    (headerOptions?.title && headerOptions.title in TAB_TITLES
      ? TAB_TITLES[headerOptions.title]
      : headerOptions?.title ?? APP_NAME);
  const displayTitle = (titleProp ?? resolvedTitle) || APP_NAME;

  const barHeight = 48;

  return (
    <View
      style={{
        paddingTop: insets.top,
        backgroundColor: NAVY,
        borderBottomWidth: 0,
      }}
    >
      <View
        className="flex-row items-center px-2"
        style={{ position: 'relative', height: barHeight }}
      >
        <View className="w-10 items-center justify-center" style={{ height: barHeight }}>
          {canGoBack ? (
            <Pressable
              onPress={() => {
                if (headerOptions?.onGoBack) {
                  headerOptions.onGoBack();
                } else {
                  navigation.goBack();
                }
              }}
              className="p-2 rounded-full active:opacity-80"
              hitSlop={12}
            >
              <ArrowLeft size={24} color="#f8fafc" />
            </Pressable>
          ) : null}
        </View>
        <View
          className="absolute left-0 right-0 px-14"
          style={{
            height: barHeight,
            justifyContent: 'center',
            alignItems: 'center',
          }}
          pointerEvents="none"
        >
          <Typography
            variant="title3"
            className="text-white"
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{ textAlign: 'center' }}
          >
            {displayTitle}
          </Typography>
        </View>
      </View>
    </View>
  );
}

export { TAB_TITLES };
