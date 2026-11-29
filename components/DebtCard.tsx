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
import { Debt } from '../types';

interface Props {
  debt: Debt;
  currencySymbol: string;
  onEdit: () => void;
  onDelete: () => void;
  onSettle: () => void;
}

const AVATAR_COLORS = ['#6C63FF', '#4ECDC4', '#FF6B81', '#45B7D1', '#F9CA24', '#6AB04C', '#E17055', '#A29BFE'];
const getAvatarColor = (name: string) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const DebtCard: React.FC<Props> = ({ debt, currencySymbol, onEdit, onDelete, onSettle }) => {
  const { colors } = useTheme();
  const swipeRef = useRef<Swipeable>(null);
  const avatarColor = getAvatarColor(debt.personName);
  const initials = debt.personName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  const isLent = debt.type === 'lent';
  const typeColor = isLent ? colors.income : colors.expense;

  const handleDelete = () => {
    Alert.alert('Delete Debt', `Delete debt with "${debt.personName}"?`, [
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

  const handleSettle = () => {
    Alert.alert('Mark as Settled', `Mark debt with "${debt.personName}" as settled?`, [
      { text: 'Cancel', style: 'cancel', onPress: () => swipeRef.current?.close() },
      {
        text: 'Settle ✓', style: 'default',
        onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          onSettle();
        },
      },
    ]);
  };

  const renderLeftActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({ inputRange: [0, 80], outputRange: [0.8, 1], extrapolate: 'clamp' });
    return (
      <TouchableOpacity onPress={handleSettle} style={[styles.actionBtn, { backgroundColor: colors.income }]}>
        <Animated.Text style={[styles.actionTxt, { transform: [{ scale }] }]}>✓{'\n'}Settle</Animated.Text>
      </TouchableOpacity>
    );
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({ inputRange: [-80, 0], outputRange: [1, 0.8], extrapolate: 'clamp' });
    return (
      <TouchableOpacity onPress={handleDelete} style={[styles.actionBtn, { backgroundColor: colors.expense }]}>
        <Animated.Text style={[styles.actionTxt, { transform: [{ scale }] }]}>🗑️{'\n'}Delete</Animated.Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable
      ref={swipeRef}
      renderLeftActions={!debt.settled ? renderLeftActions : undefined}
      renderRightActions={renderRightActions}
      overshootLeft={false}
      overshootRight={false}
    >
      <TouchableOpacity
        onPress={!debt.settled ? onEdit : undefined}
        activeOpacity={0.75}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: debt.settled ? 0.55 : 1,
          },
        ]}
      >
        <View style={[styles.accentBar, { backgroundColor: typeColor }]} />

        <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
          <Text style={styles.avatarTxt}>{initials}</Text>
        </View>

        <View style={styles.middle}>
          <View style={styles.nameRow}>
            <Text style={[styles.personName, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
              {debt.personName}
            </Text>
            {debt.settled ? (
              <View style={[styles.badge, { backgroundColor: colors.textMuted + '30' }]}>
                <Text style={[styles.badgeTxt, { color: colors.textMuted, fontFamily: 'Poppins_500Medium' }]}>Settled</Text>
              </View>
            ) : (
              <View style={[styles.badge, { backgroundColor: typeColor + '20' }]}>
                <Text style={[styles.badgeTxt, { color: typeColor, fontFamily: 'Poppins_500Medium' }]}>
                  {isLent ? '↗ Lent' : '↙ Borrowed'}
                </Text>
              </View>
            )}
          </View>
          {debt.note ? (
            <Text style={[styles.note, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]} numberOfLines={1}>
              {debt.note}
            </Text>
          ) : null}
          <Text style={[styles.date, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
            {formatDate(debt.date)}
          </Text>
        </View>

        <View style={styles.right}>
          <Text style={[styles.amount, { color: typeColor, fontFamily: 'Poppins_700Bold' }]}>
            {isLent ? '+' : '-'}{currencySymbol}{debt.amount.toLocaleString()}
          </Text>
          {!debt.settled && (
            <Text style={[styles.hint, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
              {isLent ? 'Owes you' : 'You owe'}
            </Text>
          )}
        </View>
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
  accentBar: { width: 3, height: 44, borderRadius: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: { fontSize: 16, fontFamily: 'Poppins_700Bold', color: '#fff' },
  middle: { flex: 1, gap: 3 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  personName: { fontSize: 15 },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeTxt: { fontSize: 10 },
  note: { fontSize: 12 },
  date: { fontSize: 11 },
  right: { alignItems: 'flex-end', gap: 3 },
  amount: { fontSize: 16 },
  hint: { fontSize: 10 },
  actionBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 76,
    marginVertical: 5,
    borderRadius: 18,
  },
  actionTxt: { color: '#fff', fontSize: 12, textAlign: 'center', fontFamily: 'Poppins_500Medium' },
});
