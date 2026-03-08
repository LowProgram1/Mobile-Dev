import React, { useEffect, useState } from 'react';
import { View, SafeAreaView, Modal, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Typography } from '../Components/Common/Typography';
import { CardList } from '../Components/Cards/CardList';
import { CardForm } from '../Components/Cards/CardForm';
import { FAB } from '../Components/Common/FAB';
import { UseDatabase } from '../Hooks/UseDatabase';
import { useHeaderOptions } from '../Contexts/HeaderContext';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { CardsStackParamList } from '../Navigation/TabNavigator';

function generateId(): string {
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function generateLastFour(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

const MOCK_CARDS: ICreditCard[] = [
  {
    id: '1',
    user_id: 'u1',
    card_name: 'Apple Card',
    last_four: '4231',
    credit_limit: 10000,
    closing_day: 15,
    due_day: 1,
    color_theme: '#1a1a1a',
    is_active: true,
  },
  {
    id: '2',
    user_id: 'u2',
    card_name: 'Chase Sapphire',
    last_four: '8842',
    credit_limit: 15000,
    closing_day: 20,
    due_day: 15,
    color_theme: '#0f766e',
    is_active: true,
  },
];

type Nav = NativeStackNavigationProp<CardsStackParamList, 'Cards'>;

export function CardsScreen() {
  const navigation = useNavigation<Nav>();
  const { setHeaderOptions } = useHeaderOptions();
  const { cards, setCreditCards, addCard, updateCard, removeCard } = UseDatabase();
  const [formVisible, setFormVisible] = useState(false);
  const [editingCard, setEditingCard] = useState<ICreditCard | null>(null);
  const [feedback, setFeedback] = useState<'success' | 'error' | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      setHeaderOptions({ canGoBack: false, title: 'Cards' });
    }, [setHeaderOptions])
  );
  const displayCards = cards.length > 0 ? cards : MOCK_CARDS;

  useEffect(() => {
    if (cards.length === 0) {
      setCreditCards(MOCK_CARDS);
    }
  }, [cards.length, setCreditCards]);

  const handleCardPress = (card: ICreditCard) => {
    navigation.navigate('CardDetail', { card });
  };

  const handleFormSubmit = (
    data: Partial<ICreditCard> & {
      card_name: string;
      credit_limit: number;
      closing_day: number;
      due_day: number;
      color_theme: string;
      card_number?: string;
      last_four?: string;
    }
  ) => {
    const lastFour =
      data.last_four && data.last_four.length >= 4
        ? data.last_four.slice(-4)
        : data.card_number && data.card_number.length >= 4
          ? data.card_number.slice(-4)
          : generateLastFour();
    if (editingCard) {
      updateCard(editingCard.id, {
        card_name: data.card_name,
        credit_limit: data.credit_limit,
        closing_day: data.closing_day,
        due_day: data.due_day,
        color_theme: data.color_theme,
        card_number: data.card_number,
        last_four: lastFour,
      });
    } else {
      addCard({
        id: generateId(),
        card_name: data.card_name,
        last_four: lastFour,
        credit_limit: data.credit_limit,
        closing_day: data.closing_day,
        due_day: data.due_day,
        color_theme: data.color_theme,
        is_active: true,
        card_number: data.card_number,
      });
    }
    setFeedback('success');
    setTimeout(() => setFeedback(null), 2000);
    setFormVisible(false);
    setEditingCard(null);
  };

  const handleEdit = (card: ICreditCard) => {
    setEditingCard(card);
    setFormVisible(true);
  };

  const handleDelete = (card: ICreditCard) => {
    Alert.alert(
      'Delete card',
      `Remove "${card.card_name}" (•••• ${card.last_four})? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            removeCard(card.id);
            setFeedback('success');
            setTimeout(() => setFeedback(null), 2000);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      {feedback === 'success' && (
        <View className="mx-5 mt-4 mb-2 p-2 rounded-lg border border-green-200 bg-green-50">
          <Typography variant="caption" className="text-green-700">
            {editingCard ? 'Card updated.' : 'Card added.'}
          </Typography>
        </View>
      )}
      <View className="px-5 pt-4 mb-2">
        <Typography variant="title3" className="text-gray-900 mb-2">
          Your Cards
        </Typography>
        <Typography variant="caption" className="text-gray-500">
          Tap a card for details · Edit or delete with icons
        </Typography>
      </View>
      <View className="flex-1 px-5">
        <CardList
          cards={displayCards}
          onCardPress={handleCardPress}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </View>

      <FAB onPress={() => { setEditingCard(null); setFormVisible(true); }} />

      <Modal
        visible={formVisible}
        animationType="slide"
        transparent
        onRequestClose={() => { setFormVisible(false); setEditingCard(null); }}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl p-5 max-h-[85%]">
            <Typography variant="title3" className="mb-4">
              {editingCard ? 'Edit card' : 'New card'}
            </Typography>
            <CardForm
              initialValues={editingCard}
              onSubmit={handleFormSubmit}
              onCancel={() => { setFormVisible(false); setEditingCard(null); }}
              submitLabel={editingCard ? 'Save' : 'Add'}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
