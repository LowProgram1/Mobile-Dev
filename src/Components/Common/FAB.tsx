import React from 'react';
import { Pressable, View } from 'react-native';
import { Plus } from 'lucide-react-native';

interface FABProps {
  onPress: () => void;
  className?: string;
}

export function FAB({ onPress, className = '' }: FABProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`absolute bottom-6 right-5 w-14 h-14 rounded-full bg-gray-900 items-center justify-center shadow-lg active:opacity-90 ${className}`.trim()}
    >
      <Plus size={28} color="#fff" />
    </Pressable>
  );
}
