import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../hooks/useTheme';

interface DailyBalance {
  day: number;
  income: number;
  expense: number;
  balance: number;
}

interface Props {
  data: DailyBalance[];
  currencySymbol: string;
}

const GRAPH_H = 150;
const DAY_W = 28;
const PAD_LEFT = 52;
const PAD_TOP = 10;
const PAD_BOT = 26;

const smooth = (pts: { x: number; y: number }[]) => {
  if (pts.length < 2) return pts.length === 1 ? `M ${pts[0].x} ${pts[0].y}` : '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const c1x = p0.x + (p1.x - p0.x) / 3;
    const c2x = p1.x - (p1.x - p0.x) / 3;
    d += ` C ${c1x.toFixed(1)},${p0.y.toFixed(1)} ${c2x.toFixed(1)},${p1.y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
  }
  return d;
};

export const MoneyFlowChart: React.FC<Props> = ({ data, currencySymbol }) => {
  const { colors, theme } = useTheme();

  const drawH = GRAPH_H - PAD_TOP - PAD_BOT;
  const totalW = Math.max(data.length * DAY_W + PAD_LEFT + 16, 320);
  const axisColor = theme === 'dark' ? '#3A3A5A' : '#D0D0E0';
  const textColor = colors.textMuted;

  const allAmounts = data.flatMap((d) => [d.income, d.expense]);
  const maxVal = Math.max(...allAmounts, 1);

  const toY = (val: number) => PAD_TOP + drawH - (val / maxVal) * drawH;
  const toX = (idx: number) => PAD_LEFT + idx * DAY_W + DAY_W / 2;

  const incomePoints = useMemo(
    () => data.map((d, i) => ({ x: toX(i), y: toY(d.income) })),
    [data]
  );
  const expensePoints = useMemo(
    () => data.map((d, i) => ({ x: toX(i), y: toY(d.expense) })),
    [data]
  );

  const incomePath = smooth(incomePoints);
  const expensePath = smooth(expensePoints);

  const yLabels = [0, Math.round(maxVal * 0.5), Math.round(maxVal)];

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
        Money Flow
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg width={totalW} height={GRAPH_H + 10}>
          <Defs>
            <LinearGradient id="incomeG" x1={0} y1={0} x2={0} y2={1}>
              <Stop offset="0" stopColor="#2ECC71" stopOpacity="0.2" />
              <Stop offset="1" stopColor="#2ECC71" stopOpacity="0" />
            </LinearGradient>
          </Defs>

          {yLabels.map((v) => (
            <React.Fragment key={v}>
              <Line
                x1={PAD_LEFT - 4} y1={toY(v)}
                x2={totalW - 8} y2={toY(v)}
                stroke={axisColor} strokeWidth={1}
                strokeDasharray={v === 0 ? undefined : '4,4'}
              />
              <SvgText
                x={PAD_LEFT - 8} y={toY(v) + 4}
                fontSize={8} fill={textColor}
                textAnchor="end" fontFamily="Poppins_400Regular"
              >
                {v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
              </SvgText>
            </React.Fragment>
          ))}

          {data.map((d, i) => {
            if (i % 5 !== 0 && i !== data.length - 1) return null;
            return (
              <SvgText
                key={d.day}
                x={toX(i)} y={GRAPH_H - 2}
                fontSize={8} fill={textColor}
                textAnchor="middle" fontFamily="Poppins_400Regular"
              >
                {d.day}
              </SvgText>
            );
          })}

          <Path d={incomePath} stroke="#2ECC71" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <Path d={expensePath} stroke="#E74C3C" strokeWidth={2.5} fill="none" strokeLinecap="round" />

          {incomePoints.map((p, i) =>
            data[i].income > 0 ? (
              <Circle key={`in-${i}`} cx={p.x} cy={p.y} r={3} fill="#2ECC71" />
            ) : null
          )}
          {expensePoints.map((p, i) =>
            data[i].expense > 0 ? (
              <Circle key={`ex-${i}`} cx={p.x} cy={p.y} r={3} fill="#E74C3C" />
            ) : null
          )}
        </Svg>
      </ScrollView>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#2ECC71' }]} />
          <Text style={[styles.legendTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            Income
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#E74C3C' }]} />
          <Text style={[styles.legendTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            Expenses
          </Text>
        </View>
        <Text style={[styles.legendTxt, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
          ({currencySymbol})
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    paddingTop: 14,
    paddingBottom: 10,
    overflow: 'hidden',
  },
  title: {
    fontSize: 13,
    marginLeft: 16,
    marginBottom: 6,
  },
  legend: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 16,
    paddingTop: 6,
    alignItems: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendTxt: {
    fontSize: 11,
  },
});
