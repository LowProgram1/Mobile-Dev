import React from 'react';
import { Pressable, View } from 'react-native';
import { Typography } from '../Common/Typography';
import type { ICreditCard } from '../../Interfaces/ICreditCard';

interface CreditCardVirtualProps {
  card: ICreditCard;
  onPress?: () => void;
  className?: string;
}

export function CreditCardVirtual({
  card,
  onPress,
  className = '',
}: CreditCardVirtualProps) {
  const backgroundColor = card.color_theme || '#1a1a1a';
  const isLight =
    backgroundColor.toLowerCase() === '#ffffff' ||
    backgroundColor.toLowerCase() === '#fff' ||
    /^#f[0-9a-f]{5}$/i.test(backgroundColor);

  const textColor = isLight ? '#111827' : '#ffffff';
  const chipColor = isLight ? '#d4af37' : 'rgba(255,255,255,0.3)';

  return (
    <Pressable
      onPress={onPress}
      className={`rounded-2xl overflow-hidden min-h-[180px] justify-between p-5 ${className}`.trim()}
      style={{ backgroundColor }}
    >
      <View className="flex-row justify-between items-start">
        <View
          className="w-11 h-8 rounded-md"
          style={{ backgroundColor: chipColor }}
        />
        {card.is_active ? (
          <View
            className="rounded-full px-2 py-0.5"
            style={{
              backgroundColor: isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.2)',
            }}
          >
            <Typography
              variant="caption"
              style={{ color: textColor, fontSize: 10 }}
            >
              Active
            </Typography>
          </View>
        ) : null}
      </View>
      <View>
        <Typography
          variant="caption"
          style={{ color: isLight ? '#6b7280' : 'rgba(255,255,255,0.7)' }}
          className="mb-1"
        >
          {card.card_name}
        </Typography>
        <Typography
          variant="title2"
          style={{ color: textColor }}
          className="tracking-widest"
        >
          •••• •••• •••• {card.last_four}
        </Typography>
      </View>
    </Pressable>
  );
}
