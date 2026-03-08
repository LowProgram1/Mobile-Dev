import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Typography } from '../Common/Typography';
import type { SpendingDistribution } from '../../Services/CalculationService';

const COLORS = ['#111827', '#0f766e', '#6b7280'] as const; // FP, CI, PC
const SIZE = 160;

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
  return [
    'M',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'L',
    cx,
    cy,
    'Z',
  ].join(' ');
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

type Props = {
  distribution: SpendingDistribution;
};

export function SpendingPieChart({ distribution }: Props) {
  const { fullPayment, cashInstallment, paidOrOther, labels } = distribution;
  const total = fullPayment + cashInstallment + paidOrOther || 1;
  const values = [fullPayment, cashInstallment, paidOrOther];
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const r = (SIZE / 2) * 0.85;

  let startAngle = 0;
  const segments = values.map((value, i) => {
    const ratio = value / total;
    const angle = 360 * ratio;
    const endAngle = startAngle + angle;
    const d = describeArc(cx, cy, r, startAngle, endAngle);
    startAngle = endAngle;
    return { d, color: COLORS[i] };
  });

  const legendItems = [
    { label: labels.fp, value: fullPayment, color: COLORS[0] },
    { label: labels.ci, value: cashInstallment, color: COLORS[1] },
    { label: labels.pc, value: paidOrOther, color: COLORS[2] },
  ];

  return (
    <View className="items-center">
      <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {segments.map((seg, i) => (
          <Path
            key={i}
            d={seg.d}
            fill={seg.color}
            stroke="#fff"
            strokeWidth={1}
          />
        ))}
      </Svg>
      <View className="mt-4 w-full">
        {legendItems.map((item, i) => (
          <View
            key={i}
            className="flex-row items-center justify-between py-1.5"
          >
            <View className="flex-row items-center gap-2">
              <View
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <Typography variant="caption" className="text-gray-600">
                {item.label}
              </Typography>
            </View>
            <Typography variant="caption" className="text-gray-900 font-medium">
              {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(item.value)}
            </Typography>
          </View>
        ))}
      </View>
    </View>
  );
}
