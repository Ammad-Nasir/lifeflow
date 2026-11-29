import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useTheme } from '../hooks/useTheme';

interface Slice {
  category: string;
  total: number;
  percentage: number;
}

interface Props {
  data: Slice[];
  size?: number;
  innerRadius?: number;
  currencySymbol: string;
  totalAmount: number;
}

const COLORS = [
  '#7C5CBF', '#1DAB87', '#E74C3C', '#F39C12', '#3498DB',
  '#E67E22', '#9B59B6', '#1ABC9C', '#E91E63', '#FF5722',
];

const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

const describeArc = (
  cx: number, cy: number, r: number,
  startAngle: number, endAngle: number
): string => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const large = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 0 ${end.x} ${end.y}`;
};

export const PieChart: React.FC<Props> = ({
  data,
  size = 180,
  innerRadius = 58,
  currencySymbol,
  totalAmount,
}) => {
  const { colors } = useTheme();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 8;

  if (data.length === 0) {
    return (
      <View style={[styles.empty, { width: size, height: size }]}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No expenses</Text>
      </View>
    );
  }

  let currentAngle = 0;
  const slices = data.map((item, i) => {
    const sliceAngle = (item.percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    currentAngle = endAngle;
    const isActive = activeIdx === i;
    const r = isActive ? radius + 6 : radius;
    return {
      ...item,
      color: COLORS[i % COLORS.length],
      path: describeArc(cx, cy, r, startAngle, endAngle),
      index: i,
    };
  });

  const active = activeIdx !== null ? slices[activeIdx] : null;

  return (
    <View style={styles.wrapper}>
      <Svg width={size} height={size}>
        {slices.map((s) => (
          <Path
            key={s.category}
            d={s.path}
            stroke={s.color}
            strokeWidth={activeIdx === s.index ? 18 : 14}
            fill="none"
            strokeLinecap="round"
            onPress={() => setActiveIdx(activeIdx === s.index ? null : s.index)}
          />
        ))}
        <Circle cx={cx} cy={cy} r={innerRadius} fill={colors.card} />
      </Svg>

      <View style={[styles.center, { width: innerRadius * 2 - 8, height: innerRadius * 2 - 8 }]}>
        {active ? (
          <>
            <Text style={[styles.centerEmoji]}>{active.percentage}%</Text>
            <Text style={[styles.centerLabel, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              {active.category}
            </Text>
          </>
        ) : (
          <>
            <Text style={[styles.centerAmount, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
              {currencySymbol} {totalAmount.toLocaleString()}
            </Text>
            <Text style={[styles.centerLabel, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              Total
            </Text>
          </>
        )}
      </View>

      <View style={styles.legendList}>
        {slices.map((s) => (
          <TouchableOpacity
            key={s.category}
            style={styles.legendRow}
            onPress={() => setActiveIdx(activeIdx === s.index ? null : s.index)}
          >
            <View style={[styles.legendDot, { backgroundColor: s.color }]} />
            <Text style={[styles.legendCat, { color: colors.text, fontFamily: 'Poppins_500Medium' }]}>
              {s.category}
            </Text>
            <Text style={[styles.legendPct, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              {s.percentage}%
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 12,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  center: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: (180 / 2) - 58 + 8,
  },
  centerEmoji: {
    fontSize: 18,
    fontWeight: '700',
    color: '#7C5CBF',
  },
  centerAmount: {
    fontSize: 15,
    textAlign: 'center',
  },
  centerLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  legendList: {
    width: '100%',
    paddingHorizontal: 8,
    gap: 6,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendCat: {
    flex: 1,
    fontSize: 13,
  },
  legendPct: {
    fontSize: 12,
  },
});
