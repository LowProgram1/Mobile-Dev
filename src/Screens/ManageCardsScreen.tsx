import React, { useState } from 'react';
import { View, ScrollView, Pressable, Switch, Alert, Modal } from 'react-native';
import { Plus, Edit2, Trash2 } from 'lucide-react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { CardForm } from '../Components/Cards/CardForm';
import { FAB } from '../Components/Common/FAB';
import { UseDatabase } from '../Hooks/UseDatabase';
import type { ICreditCard } from '../Interfaces/ICreditCard';

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

function generateLastFour(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function ManageCardsScreen() {
  const { profile, cards, addCard, updateCard, removeCard } = UseDatabase();
  const [formVisible, setFormVisible] = useState(false);
  const [editingCard, setEditingCard] = useState<ICreditCard | null>(null);
  const [feedback, setFeedback] = useState<'success' | 'error' | null>(null);

  const handleAddCard = () => {
    setEditingCard(null);
    setFormVisible(true);
  };

  const handleEditCard = (card: ICreditCard) => {
    setEditingCard(card);
    setFormVisible(true);
  };

  const handleDeleteCard = (card: ICreditCard) => {
    Alert.alert(
      'Archive card',
      `Archive "${card.card_name}" (•••• ${card.last_four})? You can restore it later.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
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

  const handleFormSubmit = (
    data: Partial<ICreditCard> & {
      card_name: string;
      credit_limit: number;
      closing_day: number;
      due_day: number;
      color_theme: string;
    }
  ) => {
    if (editingCard) {
      updateCard(editingCard.id, {
        card_name: data.card_name,
        credit_limit: data.credit_limit,
        closing_day: data.closing_day,
        due_day: data.due_day,
        color_theme: data.color_theme,
      });
      setFeedback('success');
    } else {
      addCard({
        id: generateId(),
        card_name: data.card_name,
        last_four: generateLastFour(),
        credit_limit: data.credit_limit,
        closing_day: data.closing_day,
        due_day: data.due_day,
        color_theme: data.color_theme,
        is_active: true,
      });
      setFeedback('success');
    }
    setTimeout(() => setFeedback(null), 2000);
    setFormVisible(false);
    setEditingCard(null);
  };

  return (
    <View className="flex-1">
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

        <Typography variant="title3" className="text-gray-900 mb-2">
          User Overview
        </Typography>
        <Card className="p-4 mb-6">
          {profile ? (
            <>
              <Typography variant="bodyBold">{profile.display_name}</Typography>
              <Typography variant="caption" className="text-gray-500 mt-1">
                {profile.email}
              </Typography>
              <View className="flex-row flex-wrap gap-2 mt-2">
                <Typography variant="caption" className="text-gray-600">
                  Currency: {profile.base_currency}
                </Typography>
                <Typography variant="caption" className="text-gray-600">
                  Budget goal: {profile.monthly_budget_goal}
                </Typography>
              </View>
            </>
          ) : (
            <Typography variant="body" className="text-gray-500">
              No profile loaded.
            </Typography>
          )}
        </Card>

        <Typography variant="title3" className="text-gray-900 mb-3">
          Cards
        </Typography>
        <Card className="overflow-hidden">
          {cards.length === 0 ? (
            <View className="p-5">
              <Typography variant="body" className="text-gray-500 text-center">
                No cards yet. Tap + to add.
              </Typography>
            </View>
          ) : (
            cards.map((card) => (
              <CardRow
                key={card.id}
                card={card}
                onEdit={() => handleEditCard(card)}
                onToggleActive={(active) => updateCard(card.id, { is_active: active })}
                onArchive={() => handleDeleteCard(card)}
              />
            ))
          )}
        </Card>
      </ScrollView>

      <FAB onPress={handleAddCard} />

      <Modal
        visible={formVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFormVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl p-5 max-h-[85%]">
            <Typography variant="title3" className="mb-4">
              {editingCard ? 'Edit card' : 'New card'}
            </Typography>
            <CardForm
              initialValues={editingCard}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setFormVisible(false);
                setEditingCard(null);
              }}
              submitLabel={editingCard ? 'Save' : 'Add'}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function CardRow({
  card,
  onEdit,
  onToggleActive,
  onArchive,
}: {
  card: ICreditCard;
  onEdit: () => void;
  onToggleActive: (active: boolean) => void;
  onArchive: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between py-4 px-4 border-b border-gray-100 last:border-b-0">
      <View className="flex-row items-center gap-3 flex-1 min-w-0">
        <View
          className="w-10 h-7 rounded"
          style={{ backgroundColor: card.color_theme }}
        />
        <View className="flex-1 min-w-0">
          <Typography variant="bodyBold" numberOfLines={1}>
            {card.card_name}
          </Typography>
          <Typography variant="caption" className="text-gray-500">
            •••• {card.last_four} · Limit {card.credit_limit.toLocaleString()}
          </Typography>
        </View>
      </View>
      <View className="flex-row items-center gap-1">
        <Pressable onPress={onEdit} className="p-2">
          <Edit2 size={20} color="#111827" />
        </Pressable>
        <Pressable onPress={onArchive} className="p-2">
          <Trash2 size={20} color="#dc2626" />
        </Pressable>
        <Typography variant="caption" className="text-gray-500 ml-1">
          Active
        </Typography>
        <Switch
          value={card.is_active}
          onValueChange={onToggleActive}
          trackColor={{ false: '#e5e7eb', true: '#111827' }}
          thumbColor="#fff"
        />
      </View>
    </View>
  );
}
