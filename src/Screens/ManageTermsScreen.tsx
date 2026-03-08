import React, { useState } from 'react';
import {
  View,
  ScrollView,
  SafeAreaView,
  Pressable,
  Modal,
  Alert,
} from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { Button } from '../Components/Common/Button';
import { Input } from '../Components/Common/Input';
import { UseDatabase } from '../Hooks/UseDatabase';
import type { IInstallmentTerm } from '../Interfaces/IInstallmentTerm';

export function ManageTermsScreen() {
  const {
    installmentTerms,
    addInstallmentTerm,
    removeInstallmentTerm,
  } = UseDatabase();
  const [modalVisible, setModalVisible] = useState(false);
  const [monthsValue, setMonthsValue] = useState('');
  const [error, setError] = useState('');

  const handleAdd = () => {
    setError('');
    const num = parseInt(monthsValue.trim(), 10);
    if (isNaN(num) || num < 1 || num > 120) {
      setError('Enter a number between 1 and 120');
      return;
    }
    if (installmentTerms.some((t) => t.value === num)) {
      setError('This term already exists');
      return;
    }
    addInstallmentTerm({
      label: `${num} Months`,
      value: num,
    });
    setMonthsValue('');
    setModalVisible(false);
  };

  const handleDelete = (term: IInstallmentTerm) => {
    Alert.alert(
      'Remove term',
      `Remove "${term.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeInstallmentTerm(term.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Typography variant="title3" className="text-gray-900 mb-2">
          Installment Terms
        </Typography>
        <Typography variant="caption" className="text-gray-500 mb-4">
          Terms used when assigning CI/PC expenses (e.g. 3, 6, 12 months).
        </Typography>

        <Card className="overflow-hidden">
          {installmentTerms.length === 0 ? (
            <View className="p-5">
              <Typography variant="body" className="text-gray-500 text-center">
                No terms. Add one below.
              </Typography>
            </View>
          ) : (
            installmentTerms
              .slice()
              .sort((a, b) => a.value - b.value)
              .map((term) => (
                <View
                  key={term.id}
                  className="flex-row items-center justify-between py-4 px-5 border-b border-gray-100 last:border-b-0"
                >
                  <Typography variant="bodyBold" className="text-gray-900">
                    {term.label}
                  </Typography>
                  <Pressable
                    onPress={() => handleDelete(term)}
                    className="p-2 rounded-full active:bg-red-50"
                    hitSlop={8}
                  >
                    <Trash2 size={20} color="#dc2626" />
                  </Pressable>
                </View>
              ))
          )}
        </Card>

        <Button
          title="Add term"
          onPress={() => setModalVisible(true)}
          className="mt-4"
          variant="secondary"
        />
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl p-5">
            <Typography variant="title3" className="text-gray-900 mb-4">
              Add installment term
            </Typography>
            {error ? (
              <View className="mb-3 p-2 rounded-lg border border-red-200 bg-red-50">
                <Typography variant="caption" className="text-red-600">
                  {error}
                </Typography>
              </View>
            ) : null}
            <Input
              label="Months (1–120)"
              value={monthsValue}
              onChangeText={setMonthsValue}
              placeholder="e.g. 12"
              keyboardType="number-pad"
            />
            <View className="flex-row gap-2">
              <Button
                title="Cancel"
                variant="secondary"
                onPress={() => {
                  setModalVisible(false);
                  setMonthsValue('');
                  setError('');
                }}
                className="flex-1"
              />
              <Button title="Add" onPress={handleAdd} className="flex-1" />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
