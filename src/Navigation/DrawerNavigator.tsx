import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { DrawerContent } from '../Components/Navigation/DrawerContent';
import { MainLayout } from './MainLayout';
import { AdminLayout } from './AdminLayout';

export type DrawerParamList = {
  Main: undefined;
  Admin: undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

export function DrawerNavigator() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        drawerContent={(props) => <DrawerContent {...props} />}
        screenOptions={{
          headerShown: false,
          drawerType: 'front',
          swipeEdgeWidth: 80,
        }}
      >
        <Drawer.Screen name="Main" component={MainLayout} />
        <Drawer.Screen
          name="Admin"
          component={AdminLayout}
          options={{ title: 'Admin' }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}
