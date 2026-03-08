import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Users, Edit2, Trash2 } from 'lucide-react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { FAB } from '../Components/Common/FAB';
import { UserForm } from '../Components/Users/UserForm';
import { UseDatabase } from '../Hooks/UseDatabase';
import { CalculationService } from '../Services/CalculationService';
import { useHeaderOptions } from '../Contexts/HeaderContext';
import type { IUserProfile } from '../Interfaces/IUserProfile';
import type { UserStackParamList } from '../Navigation';

type Nav = NativeStackNavigationProp<UserStackParamList, 'UserList'>;

function generateId(): string {
  return `u-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function UserListScreen() {
  const navigation = useNavigation<Nav>();
  const { setHeaderOptions } = useHeaderOptions();
  const {
    users,
    cards,
    purchases,
    addUser,
    updateUser,
    removeUser,
  } = UseDatabase();

  useFocusEffect(
    React.useCallback(() => {
      setHeaderOptions({ canGoBack: false, title: 'Users' });
    }, [setHeaderOptions])
  );
  const [search, setSearch] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<IUserProfile | null>(null);
  const [feedback, setFeedback] = useState<'success' | 'error' | null>(null);

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.trim().toLowerCase();
    return users.filter(
      (u) =>
        u.display_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleAddUser = () => {
    setEditingUser(null);
    setFormVisible(true);
  };

  const handleEditUser = (user: IUserProfile) => {
    setEditingUser(user);
    setFormVisible(true);
  };

  const handleDeleteUser = (user: IUserProfile) => {
    Alert.alert(
      'Delete user',
      `Remove "${user.display_name}" (${user.email})? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            removeUser(user.id);
            setFeedback('success');
            setTimeout(() => setFeedback(null), 2000);
          },
        },
      ]
    );
  };

  const handleFormSubmit = (data: Omit<IUserProfile, 'id'>) => {
    if (editingUser) {
      updateUser(editingUser.id, data);
    } else {
      addUser({ ...data, id: generateId() });
    }
    setFeedback('success');
    setTimeout(() => setFeedback(null), 2000);
    setFormVisible(false);
    setEditingUser(null);
  };

  return (
    <View className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {feedback === 'success' && (
          <View className="mb-3 p-2 rounded-lg border border-green-200 bg-green-50">
            <Typography variant="caption" className="text-green-700">
              Saved.
            </Typography>
          </View>
        )}

        <View className="flex-row items-center gap-2 mb-4">
          <Users size={22} color="#111827" />
          <Typography variant="title3" className="text-gray-900">
            Users
          </Typography>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 px-3 py-2 mb-4">
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name or email..."
            placeholderTextColor="#9ca3af"
            className="text-base text-gray-900 py-1"
          />
        </View>

        {filteredUsers.length === 0 ? (
          <Card className="p-6">
            <Typography variant="body" className="text-gray-500 text-center">
              {search.trim() ? 'No users match your search.' : 'No users yet. Tap + to add.'}
            </Typography>
          </Card>
        ) : (
          filteredUsers.map((user) => {
            const totalOutstanding = CalculationService.getUserTotalDebt(
              user.id,
              cards,
              purchases
            );
            return (
              <Card key={user.id} className="p-4 mb-3 overflow-hidden">
                <View className="flex-row items-start justify-between">
                  <Pressable
                    className="flex-1 min-w-0"
                    onPress={() => navigation.navigate('UserDetail', { user })}
                  >
                    <View className="flex-row items-center gap-2">
                      <Typography variant="bodyBold" numberOfLines={1}>
                        {user.display_name}
                      </Typography>
                      {user.role === 'admin' && (
                        <View className="bg-slate-200 px-1.5 py-0.5 rounded">
                          <Typography variant="caption" className="text-slate-700 font-medium">
                            Admin
                          </Typography>
                        </View>
                      )}
                    </View>
                    <Typography variant="caption" className="text-gray-500 mt-0.5">
                      {user.email}
                    </Typography>
                    <Typography variant="caption" className="text-gray-600 mt-1">
                      Total outstanding: {formatCurrency(totalOutstanding)}
                    </Typography>
                  </Pressable>
                  <View className="flex-row items-center gap-1">
                    <Pressable onPress={() => handleEditUser(user)} className="p-2">
                      <Edit2 size={20} color="#111827" />
                    </Pressable>
                    <Pressable onPress={() => handleDeleteUser(user)} className="p-2">
                      <Trash2 size={20} color="#dc2626" />
                    </Pressable>
                  </View>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>

      <FAB onPress={handleAddUser} />

      <Modal
        visible={formVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFormVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl p-5 max-h-[85%]">
            <Typography variant="title3" className="mb-4">
              {editingUser ? 'Edit user' : 'New user'}
            </Typography>
            <UserForm
              initialValues={editingUser}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setFormVisible(false);
                setEditingUser(null);
              }}
              submitLabel={editingUser ? 'Save' : 'Add'}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
