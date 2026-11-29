import React, { useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../hooks/useTheme';
import { AuthContext } from '../../context/AuthContext';
import { clearHabitsData, clearExpensesData } from '../../services/db';
import { CURRENCIES, Currency } from '../../types';

const AVATAR_COLORS = ['#6C63FF', '#4ECDC4', '#FF6B81', '#45B7D1', '#F9CA24', '#6AB04C'];
const getAvatarColor = (name: string) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

export default function SettingsScreen() {
  const { colors, theme, toggleTheme, currency, setCurrency } = useTheme();
  const { user, logout } = useContext(AuthContext);

  const initials = user?.name
    ? user.name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';
  const avatarColor = user?.name ? getAvatarColor(user.name) : colors.primary;

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          logout();
        },
      },
    ]);
  };

  const handleClearHabits = () => {
    Alert.alert('Clear Habits', 'This will delete all habits and their logs. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          clearHabitsData();
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert('Done', 'All habit data cleared.');
        },
      },
    ]);
  };

  const handleClearExpenses = () => {
    Alert.alert('Clear Expenses', 'This will delete all transactions. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          clearExpensesData();
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert('Done', 'All expense data cleared.');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <Text style={[styles.pageTitle, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
        Settings
      </Text>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>
              {user?.name}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              {user?.email}
            </Text>
          </View>
          <View style={[styles.memberBadge, { backgroundColor: colors.primary + '20', borderColor: colors.primary + '50' }]}>
            <Text style={[styles.memberTxt, { color: colors.primary, fontFamily: 'Poppins_600SemiBold' }]}>Pro</Text>
          </View>
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textMuted, fontFamily: 'Poppins_500Medium' }]}>
          APPEARANCE
        </Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowEmoji}>🌙</Text>
              <Text style={[styles.rowLabel, { color: colors.text, fontFamily: 'Poppins_500Medium' }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                toggleTheme();
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textMuted, fontFamily: 'Poppins_500Medium' }]}>
          CURRENCY
        </Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {CURRENCIES.map((c, index) => (
            <TouchableOpacity
              key={c.code}
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setCurrency(c.code as Currency);
              }}
              style={[
                styles.currencyRow,
                index < CURRENCIES.length - 1
                  ? [styles.rowBorder, { borderBottomColor: colors.border }]
                  : null,
              ]}
            >
              <View style={styles.rowLeft}>
                <Text style={[styles.currencySymbol, { color: colors.primary, fontFamily: 'Poppins_600SemiBold' }]}>
                  {c.symbol}
                </Text>
                <View>
                  <Text style={[styles.currencyCode, { color: colors.text, fontFamily: 'Poppins_500Medium' }]}>
                    {c.code}
                  </Text>
                  <Text style={[styles.currencyName, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
                    {c.name}
                  </Text>
                </View>
              </View>
              {currency === c.code ? (
                <Text style={[styles.checkmark, { color: colors.primary }]}>✓</Text>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textMuted, fontFamily: 'Poppins_500Medium' }]}>
          DATA MANAGEMENT
        </Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            onPress={handleClearHabits}
            style={[styles.row, styles.rowBorder, { borderBottomColor: colors.border }]}
          >
            <View style={styles.rowLeft}>
              <Text style={styles.rowEmoji}>🧹</Text>
              <Text style={[styles.rowLabel, { color: colors.text, fontFamily: 'Poppins_500Medium' }]}>
                Clear Habit Data
              </Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleClearExpenses} style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowEmoji}>🗑️</Text>
              <Text style={[styles.rowLabel, { color: colors.text, fontFamily: 'Poppins_500Medium' }]}>
                Clear Expense Data
              </Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textMuted, fontFamily: 'Poppins_500Medium' }]}>
          ACCOUNT
        </Text>
        <TouchableOpacity
          onPress={handleLogout}
          style={[styles.logoutBtn, { backgroundColor: colors.expense + '18', borderColor: colors.expense }]}
        >
          <Text style={[styles.logoutTxt, { color: colors.expense, fontFamily: 'Poppins_600SemiBold' }]}>
            🚪  Log Out
          </Text>
        </TouchableOpacity>

        <Text style={[styles.version, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
          LifeFlow v1.0.0 — 100% Offline
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  pageTitle: { fontSize: 26, paddingHorizontal: 20, paddingVertical: 16 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40, gap: 8 },
  sectionHeader: { fontSize: 11, letterSpacing: 0.8, marginTop: 8, marginBottom: 4, paddingLeft: 4 },
  section: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  profileCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, borderWidth: 1, padding: 16, gap: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 20, fontFamily: 'Poppins_700Bold', color: '#fff' },
  memberBadge: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  memberTxt: { fontSize: 12 },
  profileInfo: { flex: 1, gap: 2 },
  profileName: { fontSize: 16 },
  profileEmail: { fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowEmoji: { fontSize: 20 },
  rowLabel: { fontSize: 15 },
  rowBorder: { borderBottomWidth: 1 },
  chevron: { fontSize: 20 },
  currencyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  currencySymbol: { fontSize: 16, width: 32, textAlign: 'center' },
  currencyCode: { fontSize: 14 },
  currencyName: { fontSize: 12 },
  checkmark: { fontSize: 18, fontWeight: '700' },
  logoutBtn: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  logoutTxt: { fontSize: 15 },
  version: { fontSize: 12, textAlign: 'center', marginTop: 16 },
});
