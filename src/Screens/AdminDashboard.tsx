import React, { useState } from 'react';
import { View, ScrollView, Pressable, Switch } from 'react-native';
import { Plus } from 'lucide-react-native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { Button } from '../Components/Common/Button';
import { Input } from '../Components/Common/Input';
import { UseDatabase } from '../Hooks/UseDatabase';
import type { ICreditCard } from '../Interfaces/ICreditCard';

const COLOR_PRESETS = [
  { label: 'Dark', value: '#1a1a1a' },
  { label: 'Teal', value: '#0f766e' },
  { label: 'Slate', value: '#334155' },
  { label: 'Indigo', value: '#4338ca' },
];

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

function generateLastFour(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function AdminDashboard() {
  const { profile, cards, addCard, updateCard } = UseDatabase();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formName, setFormName] = useState('');
  const [formLimit, setFormLimit] = useState('');
  const [formClosingDay, setFormClosingDay] = useState('');
  const [formDueDay, setFormDueDay] = useState('');
  const [formColor, setFormColor] = useState(COLOR_PRESETS[0].value);

  const handleAddCard = () => {
    const name = formName.trim();
    const limit = parseInt(formLimit, 10);
    const closing = parseInt(formClosingDay, 10);
    const due = parseInt(formDueDay, 10);
    if (!name || isNaN(limit) || isNaN(closing) || isNaN(due)) return;
    addCard({
      id: generateId(),
      card_name: name,
      last_four: generateLastFour(),
      credit_limit: limit,
      closing_day: Math.min(31, Math.max(1, closing)),
      due_day: Math.min(31, Math.max(1, due)),
      color_theme: formColor,
      is_active: true,
    });
    setFormName('');
    setFormLimit('');
    setFormClosingDay('');
    setFormDueDay('');
    setFormColor(COLOR_PRESETS[0].value);
    setShowAddForm(false);
  };

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* User Overview */}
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
            No profile loaded. Sign in to see stats.
          </Typography>
        )}
      </Card>

      {/* Card Management */}
      <View className="flex-row items-center justify-between mb-3">
        <Typography variant="title3" className="text-gray-900">
          Cards
        </Typography>
        <Pressable
          onPress={() => setShowAddForm(!showAddForm)}
          className="flex-row items-center gap-2 bg-gray-900 rounded-xl px-4 py-2.5"
        >
          <Plus size={20} color="#fff" />
          <Typography variant="bodyBold" className="text-white">
            Add Card
          </Typography>
        </Pressable>
      </View>

      {showAddForm && (
        <Card className="p-4 mb-4">
          <Typography variant="bodyBold" className="mb-3">
            New card
          </Typography>
          <Input
            label="Card name"
            value={formName}
            onChangeText={setFormName}
            placeholder="e.g. Apple Card"
          />
          <Input
            label="Credit limit"
            value={formLimit}
            onChangeText={setFormLimit}
            placeholder="10000"
            keyboardType="number-pad"
          />
          <Input
            label="Closing day (1–31)"
            value={formClosingDay}
            onChangeText={setFormClosingDay}
            placeholder="15"
            keyboardType="number-pad"
          />
          <Input
            label="Due day (1–31)"
            value={formDueDay}
            onChangeText={setFormDueDay}
            placeholder="1"
            keyboardType="number-pad"
          />
          <Typography variant="label" className="text-gray-700 mb-1.5">
            Color theme
          </Typography>
          <View className="flex-row flex-wrap gap-2 mb-3">
            {COLOR_PRESETS.map((preset) => (
              <Pressable
                key={preset.value}
                onPress={() => setFormColor(preset.value)}
                className="w-10 h-10 rounded-full border-2 border-gray-200"
                style={{
                  backgroundColor: preset.value,
                  borderColor: formColor === preset.value ? '#111827' : '#e5e7eb',
                }}
              />
            ))}
          </View>
          <View className="flex-row gap-2">
            <Button
              title="Cancel"
              variant="secondary"
              onPress={() => setShowAddForm(false)}
              className="flex-1"
            />
            <Button
              title="Add"
              onPress={handleAddCard}
              className="flex-1"
            />
          </View>
        </Card>
      )}

      <Card className="overflow-hidden">
        {cards.length === 0 ? (
          <View className="p-5">
            <Typography variant="body" className="text-gray-500 text-center">
              No cards yet. Add one above.
            </Typography>
          </View>
        ) : (
          cards.map((card) => (
            <CardRow
              key={card.id}
              card={card}
              onToggleActive={(active) =>
                updateCard(card.id, { is_active: active })
              }
            />
          ))
        )}
      </Card>
    </ScrollView>
  );
}

function CardRow({
  card,
  onToggleActive,
}: {
  card: ICreditCard;
  onToggleActive: (active: boolean) => void;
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
      <View className="flex-row items-center gap-2">
        <Typography variant="caption" className="text-gray-500">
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
