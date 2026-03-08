import React from 'react';
import { View } from 'react-native';
import { Header } from '../Components/Navigation/Header';
import { TabNavigator } from './TabNavigator';
import { HeaderProvider } from '../Contexts/HeaderContext';

export function MainLayout() {
  return (
    <HeaderProvider>
      <View className="flex-1 bg-[#f5f5f7]">
        <Header />
        <View className="flex-1">
          <TabNavigator />
        </View>
      </View>
    </HeaderProvider>
  );
}
