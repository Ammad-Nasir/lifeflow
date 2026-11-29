import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { Transaction } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/icons';

interface Props {
  transaction: Transaction;
  currencySymbol: string;
  onEdit: () => void;
  onDelete: () => void;
}

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const ExpenseCard: React.FC<Props> = ({
  transaction,
  currencySymbol,
  onEdit,
  onDelete,
}) => {
  const { colors } = useTheme();
  const swipeRef = useRef<Swipeable>(null);

  const catMap =
    transaction.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const catInfo = catMap[transaction.category] || { emoji: '📦', color: '#B0B0C0' };

  const amountColor =
    transaction.type === 'income' ? colors.income : colors.expense;
  const amountPrefix = transaction.type === 'income' ? '+' : '-';

  const handleDelete = () => {
    Alert.alert('Delete Transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel', onPress: () => swipeRef.current?.close() },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          onDelete();
        },
      },
    ]);
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.8],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
        <Animated.Text style={[styles.deleteBtnText, { transform: [{ scale }] }]}>
          🗑️{'\n'}Delete
        </Animated.Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable ref={swipeRef} renderRightActions={renderRightActions} overshootRight={false}>
      <TouchableOpacity
        onPress={onEdit}
        activeOpacity={0.75}
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={[styles.accentBar, { backgroundColor: amountColor }]} />
        <View style={[styles.iconBg, { backgroundColor: catInfo.color + '25' }]}>
          <Text style={styles.icon}>{catInfo.emoji}</Text>
        </View>
        <View style={styles.middle}>
          <View style={styles.topRow}>
            <Text style={[styles.category, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
              {transaction.category}
            </Text>
            <View style={[styles.typeBadge, { backgroundColor: amountColor + '18' }]}>
              <Text style={[styles.typeBadgeTxt, { color: amountColor, fontFamily: 'Poppins_500Medium' }]}>
                {transaction.type === 'income' ? '↑ Income' : '↓ Expense'}
              </Text>
            </View>
          </View>
          {transaction.note ? (
            <Text style={[styles.note, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]} numberOfLines={1}>
              {transaction.note}
            </Text>
          ) : null}
          <Text style={[styles.date, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
            {formatDate(transaction.date)}
          </Text>
        </View>
        <Text style={[styles.amount, { color: amountColor, fontFamily: 'Poppins_700Bold' }]}>
          {amountPrefix}{currencySymbol}{transaction.amount.toLocaleString()}
        </Text>
      </TouchableOpacity>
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
    overflow: 'hidden',
  },
  accentBar: { width: 3, height: 48, borderRadius: 2 },
  iconBg: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 22 },
  middle: { flex: 1, gap: 3 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  category: { fontSize: 14 },
  typeBadge: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  typeBadgeTxt: { fontSize: 10 },
  note: { fontSize: 12 },
  date: { fontSize: 11 },
  amount: { fontSize: 16, minWidth: 80, textAlign: 'right' },
  deleteBtn: {
    backgroundColor: '#E74C3C',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginVertical: 5,
    borderRadius: 18,
  },
  deleteBtnText: { color: '#fff', fontSize: 12, textAlign: 'center', fontFamily: 'Poppins_500Medium' },
});
