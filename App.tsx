import 'react-native-gesture-handler';
import './global.css';
import { StatusBar } from 'expo-status-bar';
import { AdminProvider } from './src/Contexts/AdminContext';
import { DrawerNavigator } from './src/Navigation/DrawerNavigator';

export default function App() {
  return (
    <AdminProvider>
      <DrawerNavigator />
      <StatusBar style="dark" />
    </AdminProvider>
  );
}
