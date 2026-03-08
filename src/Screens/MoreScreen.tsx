import React from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useHeaderOptions } from '../Contexts/HeaderContext';
import { MoreContent } from '../Components/MoreContent';

/**
 * "More" tab screen. Shows profile, settings, admin mode, and logout inside the tab (no drawer).
 */
export function MoreScreen() {
  const { setHeaderOptions } = useHeaderOptions();

  useFocusEffect(
    React.useCallback(() => {
      setHeaderOptions({ canGoBack: false, title: 'More' });
    }, [setHeaderOptions])
  );

  return (
    <View className="flex-1 bg-[#f5f5f7]">
      <MoreContent />
    </View>
  );
}
