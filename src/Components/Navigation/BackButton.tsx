import React from 'react';
import { Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';

export function BackButton() {
  const navigation = useNavigation();

  return (
    <Pressable
      onPress={() => navigation.goBack()}
      className="p-2 -ml-1 rounded-full active:bg-gray-200/80"
      hitSlop={12}
    >
      <ArrowLeft size={24} color="#111827" />
    </Pressable>
  );
}
