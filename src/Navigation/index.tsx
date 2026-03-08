/**
 * Navigation entry: Root Drawer -> Main (MainLayout) | Admin (AdminLayout/AdminStack).
 * - Drawer: Main + Admin (Admin visible when Admin Mode on). Sidebar: Profile, Settings, Admin Mode toggle.
 * - MainLayout: custom Header + TabNavigator (Dashboard, Cards, Users tabs).
 * - AdminStack: Admin home -> Manage Terms | Add expense (admin header: dark slate).
 */
export { DrawerNavigator } from './DrawerNavigator';
export type { DrawerParamList } from './DrawerNavigator';
export { MainLayout } from './MainLayout';
export { AdminLayout } from './AdminLayout';
export { AdminStack } from './AdminStack';
export type { AdminStackParamList } from './AdminStack';
export { TabNavigator } from './TabNavigator';
export type {
  TabParamList,
  DashboardStackParamList,
  CardsStackParamList,
  UserStackParamList,
} from './TabNavigator';
