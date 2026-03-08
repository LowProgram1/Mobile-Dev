import React from 'react';
import {
  DrawerContentScrollView,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { MoreContent } from '../MoreContent';

export function DrawerContent(props: DrawerContentComponentProps) {
  return (
    <DrawerContentScrollView
      contentContainerStyle={{ flex: 1 }}
      className="bg-white"
    >
      <MoreContent onBeforeNavigate={() => props.navigation.closeDrawer()} />
    </DrawerContentScrollView>
  );
}
