import React, { useMemo } from 'react';
import {
  FlatList,
  View,
  Pressable,
  ListRenderItem,
} from 'react-native';
import { Pencil, Trash2 } from 'lucide-react-native';
import { Typography } from '../Common/Typography';
import { UseDatabase } from '../../Hooks/UseDatabase';
import { CalculationService } from '../../Services/CalculationService';
import type { ICreditCard } from '../../Interfaces/ICreditCard';

function maskNumber(card: ICreditCard): string {
  const last4 = card.last_four || (card.card_number && card.card_number.slice(-4)) || '****';
  if (card.card_number && card.card_number.length > 4) {
    return `•••• •••• •••• ${last4}`;
  }
  return `•••• ${last4}`;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

interface CardListProps {
  cards: ICreditCard[];
  onCardPress?: (card: ICreditCard) => void;
  onEdit?: (card: ICreditCard) => void;
  onDelete?: (card: ICreditCard) => void;
  className?: string;
}

export function CardList({
  cards,
  onCardPress,
  onEdit,
  onDelete,
  className = '',
}: CardListProps) {
  const { purchases, expenses } = UseDatabase();
  const activeCards = useMemo(
    () => cards.filter((c) => c.is_active),
    [cards]
  );

  const getBalance = useMemo(() => {
    return (card: ICreditCard) => {
      const stats = CalculationService.getCardStats(
        card.id,
        card,
        purchases,
        expenses
      );
      return stats.debt;
    };
  }, [purchases, expenses]);

  const renderItem: ListRenderItem<ICreditCard> = ({ item: card }) => {
    const balance = getBalance(card);
    const masked = maskNumber(card);
    return (
      <View
        className={`flex-row items-center rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden mb-3 ${className}`.trim()}
      >
        <Pressable
          onPress={() => onCardPress?.(card)}
          className="flex-1 flex-row items-center py-4 px-4"
          style={{ minHeight: 72 }}
        >
          <View
            className="w-1 h-12 rounded-full"
            style={{ backgroundColor: card.color_theme || '#1a1a1a' }}
          />
          <View className="flex-1 ml-4">
            <Typography variant="bodyBold" className="text-gray-900" numberOfLines={1}>
              {card.card_name}
            </Typography>
            <Typography variant="caption" className="text-gray-500 mt-0.5">
              {masked}
            </Typography>
            <Typography variant="caption" className="text-gray-700 mt-1">
              Balance: {formatCurrency(balance)}
            </Typography>
          </View>
        </Pressable>
        <View className="flex-row items-center pr-2 gap-1">
          <Pressable
            onPress={() => onEdit?.(card)}
            className="p-2 rounded-full active:bg-gray-100"
            hitSlop={8}
          >
            <Pencil size={20} color="#6b7280" />
          </Pressable>
          <Pressable
            onPress={() => onDelete?.(card)}
            className="p-2 rounded-full active:bg-red-50"
            hitSlop={8}
          >
            <Trash2 size={20} color="#dc2626" />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={activeCards}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      scrollEnabled
      horizontal={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: 8, paddingBottom: 24 }}
      ListEmptyComponent={
        <View className="py-8">
          <Typography variant="body" className="text-gray-500 text-center">
            No cards yet
          </Typography>
        </View>
      }
    />
  );
}
