import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import Svg, {
  Path,
  Circle,
  Line,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import { useTheme } from '../hooks/useTheme';

interface DataPoint {
  day: number;
  percentage: number;
}

interface Props {
  data: DataPoint[];
  month: number;
  year: number;
}

const GRAPH_HEIGHT = 160;
const DAY_WIDTH = 28;
const PADDING_LEFT = 44;
const PADDING_TOP = 12;
const PADDING_BOTTOM = 28;
const Y_LABELS = [0, 20, 40, 60, 80, 100];

const createSmoothPath = (points: { x: number; y: number }[]): string => {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const cp1x = p0.x + (p1.x - p0.x) / 3;
    const cp1y = p0.y;
    const cp2x = p1.x - (p1.x - p0.x) / 3;
    const cp2y = p1.y;
    path += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
  }
  return path;
};

export const HabitGraph: React.FC<Props> = ({ data, month, year }) => {
  const { colors, theme } = useTheme();
  const screenW = Dimensions.get('window').width;

  const drawableH = GRAPH_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const totalWidth = Math.max(data.length * DAY_WIDTH + PADDING_LEFT + 16, screenW - 32);

  const toY = (pct: number) =>
    PADDING_TOP + drawableH - (pct / 100) * drawableH;

  const toX = (dayIndex: number) =>
    PADDING_LEFT + dayIndex * DAY_WIDTH + DAY_WIDTH / 2;

  const points = useMemo(
    () => data.map((d, i) => ({ x: toX(i), y: toY(d.percentage) })),
    [data]
  );

  const smoothPath = useMemo(() => createSmoothPath(points), [points]);

  const avgPct =
    data.length > 0
      ? data.reduce((s, d) => s + d.percentage, 0) / data.length
      : 0;
  const avgY = toY(avgPct);

  const svgTotalHeight = GRAPH_HEIGHT + 10;

  const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long' });

  const axisColor = theme === 'dark' ? '#3A3A5A' : '#D0D0E0';
  const textColor = colors.textMuted;

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
        Monthly Progress — {monthName} {year}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ width: totalWidth, height: svgTotalHeight }}>
          <Svg width={totalWidth} height={svgTotalHeight}>
            <Defs>
              <LinearGradient
                id="lineGrad"
                x1={PADDING_LEFT}
                y1={0}
                x2={totalWidth - 16}
                y2={0}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0" stopColor="#7C5CBF" stopOpacity="1" />
                <Stop offset="1" stopColor="#1DAB87" stopOpacity="1" />
              </LinearGradient>
              <LinearGradient
                id="fillGrad"
                x1={0}
                y1={0}
                x2={0}
                y2={1}
                gradientUnits="objectBoundingBox"
              >
                <Stop offset="0" stopColor="#7C5CBF" stopOpacity="0.25" />
                <Stop offset="1" stopColor="#7C5CBF" stopOpacity="0" />
              </LinearGradient>
            </Defs>

            {Y_LABELS.map((label) => {
              const y = toY(label);
              return (
                <React.Fragment key={label}>
                  <Line
                    x1={PADDING_LEFT - 6}
                    y1={y}
                    x2={totalWidth - 8}
                    y2={y}
                    stroke={axisColor}
                    strokeWidth={1}
                    strokeDasharray={label === 0 ? undefined : '4,4'}
                  />
                  <SvgText
                    x={PADDING_LEFT - 10}
                    y={y + 4}
                    fontSize={9}
                    fill={textColor}
                    textAnchor="end"
                    fontFamily="Poppins_400Regular"
                  >
                    {label}
                  </SvgText>
                </React.Fragment>
              );
            })}

            {data.map((d, i) => {
              if (i % 5 !== 0 && i !== data.length - 1) return null;
              return (
                <SvgText
                  key={d.day}
                  x={toX(i)}
                  y={GRAPH_HEIGHT - 2}
                  fontSize={9}
                  fill={textColor}
                  textAnchor="middle"
                  fontFamily="Poppins_400Regular"
                >
                  {d.day}
                </SvgText>
              );
            })}

            {avgPct > 0 && (
              <Line
                x1={PADDING_LEFT}
                y1={avgY}
                x2={totalWidth - 8}
                y2={avgY}
                stroke="#F39C12"
                strokeWidth={1.5}
                strokeDasharray="6,4"
                opacity={0.7}
              />
            )}

            {smoothPath.length > 0 && (
              <Path
                d={smoothPath}
                stroke="url(#lineGrad)"
                strokeWidth={2.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((p, i) => (
              <React.Fragment key={i}>
                <Circle cx={p.x} cy={p.y} r={4} fill="url(#lineGrad)" opacity={0.9} />
                <Circle cx={p.x} cy={p.y} r={2} fill="#fff" />
              </React.Fragment>
            ))}
          </Svg>
        </View>
      </ScrollView>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#7C5CBF' }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            Daily %
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: '#F39C12' }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            Avg {avgPct.toFixed(0)}%
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    paddingTop: 14,
    paddingBottom: 10,
    overflow: 'hidden',
  },
  title: {
    fontSize: 13,
    marginLeft: 16,
    marginBottom: 8,
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLine: {
    width: 14,
    height: 2,
    borderRadius: 1,
  },
  legendText: {
    fontSize: 11,
  },
});
