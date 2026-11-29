import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Swipeable } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { Habit } from '../types';

interface Props {
  habit: Habit;
  isCompleted: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  selectedDate: string;
}

const EMOJI_BG = ['#6C63FF22', '#4ECDC422', '#FF6B8122', '#45B7D122', '#F9CA2422', '#6AB04C22', '#E1705522'];
const getEmojiColor = (name: string) => EMOJI_BG[name.charCodeAt(0) % EMOJI_BG.length];

function CheckRing({ done, color }: { done: boolean; color: string }) {
  const size = 34;
  const stroke = 2.5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={done ? color : '#44444466'}
          strokeWidth={stroke} fill={done ? color + '20' : 'transparent'}
          strokeDasharray={circ}
          strokeDashoffset={done ? 0 : circ * 0.25}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {done && <Text style={{ fontSize: 14, color }}>✓</Text>}
    </View>
  );
}

export const HabitCard: React.FC<Props> = ({ habit, isCompleted, onToggle, onEdit, onDelete }) => {
  const { colors } = useTheme();
  const swipeRef = useRef<Swipeable>(null);
  const emojiBg = getEmojiColor(habit.name);

  const handleToggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle();
  };

  const handleDelete = () => {
    Alert.alert('Delete Habit', `Delete "${habit.name}"?`, [
      { text: 'Cancel', style: 'cancel', onPress: () => swipeRef.current?.close() },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          onDelete();
        },
      },
    ]);
  };

  const renderRightActions = (_p: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
    const scale = dragX.interpolate({ inputRange: [-80, 0], outputRange: [1, 0.8], extrapolate: 'clamp' });
    return (
      <TouchableOpacity onPress={handleDelete} style={[styles.swipeAction, { backgroundColor: colors.expense }]}>
        <Animated.Text style={[styles.swipeActionTxt, { transform: [{ scale }] }]}>🗑️{'\n'}Delete</Animated.Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable ref={swipeRef} renderRightActions={renderRightActions} overshootRight={false}>
      <View style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isCompleted ? colors.primary + '50' : colors.border,
          borderLeftColor: isCompleted ? colors.primary : colors.border,
          borderLeftWidth: isCompleted ? 3 : 1,
        },
      ]}>
        <View style={[styles.emojiBubble, { backgroundColor: emojiBg }]}>
          <Text style={styles.emoji}>{habit.emoji}</Text>
        </View>

        <TouchableOpacity style={styles.nameArea} onPress={onEdit} activeOpacity={0.7}>
          <Text style={[
            styles.name,
            {
              color: isCompleted ? colors.textSecondary : colors.text,
              textDecorationLine: isCompleted ? 'line-through' : 'none',
              fontFamily: 'Poppins_600SemiBold',
            },
          ]}>
            {habit.name}
          </Text>
          <Text style={[styles.editHint, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
            Tap to edit
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleToggle} activeOpacity={0.8} style={styles.checkArea}>
          <CheckRing done={isCompleted} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 5,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
  },
  emojiBubble: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 24 },
  nameArea: { flex: 1, gap: 2 },
  name: { fontSize: 15 },
  editHint: { fontSize: 10 },
  checkArea: { padding: 4 },
  swipeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginVertical: 5,
    borderRadius: 18,
  },
  swipeActionTxt: { color: '#fff', fontSize: 12, textAlign: 'center', fontFamily: 'Poppins_500Medium' },
});
