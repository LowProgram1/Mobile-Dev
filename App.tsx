import 'react-native-gesture-handler';
import './global.css';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/Contexts/AuthContext';
import { AdminProvider } from './src/Contexts/AdminContext';
import { DrawerNavigator } from './src/Navigation/DrawerNavigator';
import { LoginScreen } from './src/Screens/LoginScreen';
import { Typography } from './src/Components/Common/Typography';

function AppContent() {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#e8eef4' }}>
        <Typography variant="hero" style={{ color: '#2c5282', fontWeight: '700', marginBottom: 12 }}>
          CardFlow
        </Typography>
        <ActivityIndicator size="large" color="#2c5282" />
      </View>
    );
  }
  if (!session) {
    return <LoginScreen />;
  }
  return (
    <AdminProvider>
      <DrawerNavigator />
    </AdminProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <StatusBar style="dark" />
    </AuthProvider>
  );
}
