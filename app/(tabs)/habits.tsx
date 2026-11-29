import React, { useState, useContext, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../hooks/useTheme';
import { AuthContext } from '../../context/AuthContext';
import { useHabits } from '../../hooks/useHabits';
import { HabitCard } from '../../components/HabitCard';
import { HabitGraph } from '../../components/HabitGraph';
import { AddHabitModal } from '../../components/AddHabitModal';
import { Logo } from '../../components/Logo';
import { Habit } from '../../types';

const pad = (n: number) => String(n).padStart(2, '0');
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function ProgressRing({ pct, colors }: { pct: number; colors: any }) {
  const size = 170;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(pct, 100) / 100) * circ;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <SvgGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primary} />
            <Stop offset="1" stopColor={colors.accent} />
          </SvgGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.border} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r}
          stroke="url(#g)" strokeWidth={stroke} fill="none"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={{ fontSize: 38, fontFamily: 'Poppins_700Bold', color: colors.text }}>{pct}%</Text>
      <Text style={{ fontSize: 11, fontFamily: 'Poppins_400Regular', color: colors.textSecondary, marginTop: -4 }}>complete</Text>
    </View>
  );
}

export default function HabitsScreen() {
  const { colors } = useTheme();
  const { user } = useContext(AuthContext);
  const {
    habits, isLoading, addHabit, editHabit, removeHabit,
    toggleLog, isCompleted, getDailyProgress, refresh, currentYear, currentMonth,
  } = useHabits();

  const now = new Date();
  const [selectedDay, setSelectedDay] = useState(now.getDate());
  const [liveTime, setLiveTime] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [addError, setAddError] = useState('');

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  useEffect(() => {
    const t = setInterval(() => setLiveTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const selectedDate = `${currentYear}-${pad(currentMonth)}-${pad(selectedDay)}`;
  const graphData = useMemo(() => getDailyProgress(), [getDailyProgress]);

  const completedToday = habits.filter((h) => isCompleted(h.id, selectedDate)).length;
  const progressPct = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

  const streak = useMemo(() => {
    if (habits.length === 0) return 0;
    let count = 0;
    const base = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const ds = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      if (habits.some((h) => isCompleted(h.id, ds))) count++;
      else break;
    }
    return count;
  }, [habits, isCompleted]);

  const motivation =
    progressPct === 100 ? '🎉 Perfect day!' :
    progressPct >= 75  ? '🔥 Almost there!' :
    progressPct >= 50  ? '💪 Great progress!' :
    progressPct > 0    ? '⚡ Keep going!' : '🌟 Let\'s crush it!';

  const timeLabel = `${pad(liveTime.getHours())}:${pad(liveTime.getMinutes())}`;
  const dateLabel = `${DAY_NAMES[liveTime.getDay()]}, ${MONTH_NAMES[liveTime.getMonth()]} ${liveTime.getDate()}`;

  const handleAddOrEdit = (name: string, emoji: string) => {
    if (editingHabit) {
      editHabit(editingHabit.id, name, emoji);
      setEditingHabit(null);
    } else {
      const result = addHabit(name, emoji);
      if (!result.success) setAddError(result.error || '');
    }
  };

  const openEdit = async (habit: Habit) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingHabit(habit);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={{ gap: 2 }}>
          <Logo size={32} showText textColor={colors.text} />
          <Text style={[styles.timeText, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>{timeLabel}  ·  {dateLabel}</Text>
          <Text style={[styles.greeting, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            Hey, {user?.name?.split(' ')[0]} 👋
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 8 }}>
          {streak > 0 && (
            <View style={[styles.streakBadge, { backgroundColor: colors.accent + '20', borderColor: colors.accent + '60' }]}>
              <Text style={[styles.streakTxt, { color: colors.accent, fontFamily: 'Poppins_700Bold' }]}>🔥 {streak} day{streak !== 1 ? 's' : ''}</Text>
            </View>
          )}
          <TouchableOpacity
            onPress={() => { setEditingHabit(null); setAddError(''); setModalVisible(true); }}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            disabled={habits.length >= 10}
          >
            <Text style={styles.addBtnTxt}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {addError ? (
        <View style={[styles.errBanner, { backgroundColor: colors.expense + '20' }]}>
          <Text style={[styles.errBannerTxt, { color: colors.expense, fontFamily: 'Poppins_400Regular' }]}>{addError}</Text>
        </View>
      ) : null}

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ProgressRing pct={progressPct} colors={colors} />
          <Text style={[styles.motivationTxt, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>{motivation}</Text>
          <Text style={[styles.heroSub, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            {completedToday} of {habits.length} habits done today
          </Text>
          <View style={[styles.heroStatsRow, { borderTopColor: colors.border }]}>
            {[
              { val: habits.length, lbl: 'Total', clr: colors.primary },
              { val: completedToday, lbl: 'Done', clr: colors.income },
              { val: habits.length - completedToday, lbl: 'Remaining', clr: colors.expense },
            ].map((s, i) => (
              <React.Fragment key={s.lbl}>
                {i > 0 && <View style={[styles.statDiv, { backgroundColor: colors.border }]} />}
                <View style={styles.statItem}>
                  <Text style={[styles.statVal, { color: s.clr, fontFamily: 'Poppins_700Bold' }]}>{s.val}</Text>
                  <Text style={[styles.statLbl, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>{s.lbl}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Poppins_600SemiBold' }]}>
          {MONTH_NAMES[currentMonth - 1]} {currentYear}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
          {days.map((day) => {
            const d = new Date(currentYear, currentMonth - 1, day);
            const dateStr = `${currentYear}-${pad(currentMonth)}-${pad(day)}`;
            const isToday = day === now.getDate() && currentMonth === now.getMonth() + 1;
            const isSelected = day === selectedDay;
            const done = habits.filter((h) => isCompleted(h.id, dateStr)).length;
            const allDone = habits.length > 0 && done === habits.length;
            return (
              <TouchableOpacity
                key={day}
                onPress={() => setSelectedDay(day)}
                style={[
                  styles.dayBtn,
                  {
                    backgroundColor: isSelected ? colors.primary : allDone ? colors.income + '25' : colors.card,
                    borderColor: isSelected ? colors.primary : isToday ? colors.accent : allDone ? colors.income + '80' : colors.border,
                    borderWidth: 1.5,
                  },
                ]}
              >
                <Text style={[styles.dayLetter, { color: isSelected ? '#fff' : colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
                  {DAY_NAMES[d.getDay()][0]}
                </Text>
                <Text style={[styles.dayNum, { color: isSelected ? '#fff' : isToday ? colors.accent : colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
                  {day}
                </Text>
                {done > 0 && !isSelected && (
                  <View style={[styles.activityDot, { backgroundColor: allDone ? colors.income : colors.primary }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Poppins_600SemiBold' }]}>
          {selectedDay === now.getDate() && currentMonth === now.getMonth() + 1 ? "Today's Habits" : `${MONTH_NAMES[currentMonth - 1]} ${selectedDay}`}
        </Text>

        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : habits.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>No habits yet</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              Tap "+ Add" to start your journey
            </Text>
          </View>
        ) : (
          <FlatList
            data={habits}
            keyExtractor={(h) => String(h.id)}
            renderItem={({ item }) => (
              <HabitCard
                habit={item}
                selectedDate={selectedDate}
                isCompleted={isCompleted(item.id, selectedDate)}
                onToggle={() => toggleLog(item.id, selectedDate)}
                onEdit={() => openEdit(item)}
                onDelete={() => removeHabit(item.id)}
              />
            )}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 8 }}
          />
        )}

        {habits.length > 0 && (
          <View style={styles.graphWrap}>
            <HabitGraph data={graphData} month={currentMonth} year={currentYear} />
          </View>
        )}
        <View style={{ height: 32 }} />
      </ScrollView>

      <AddHabitModal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); setEditingHabit(null); }}
        onSave={handleAddOrEdit}
        editingHabit={editingHabit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  timeText: { fontSize: 11 },
  greeting: { fontSize: 13 },
  streakBadge: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  streakTxt: { fontSize: 12 },
  addBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14 },
  addBtnTxt: { color: '#fff', fontSize: 14, fontFamily: 'Poppins_600SemiBold' },
  errBanner: { marginHorizontal: 20, borderRadius: 10, padding: 10, marginBottom: 8 },
  errBannerTxt: { fontSize: 13 },
  heroCard: { marginHorizontal: 16, borderRadius: 22, borderWidth: 1, padding: 22, alignItems: 'center', gap: 8, marginBottom: 4 },
  motivationTxt: { fontSize: 15 },
  heroSub: { fontSize: 13 },
  heroStatsRow: { flexDirection: 'row', width: '100%', paddingTop: 14, borderTopWidth: 1, marginTop: 6 },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statVal: { fontSize: 22 },
  statLbl: { fontSize: 11 },
  statDiv: { width: 1, height: 36, alignSelf: 'center' },
  sectionLabel: { fontSize: 13, paddingHorizontal: 20, marginTop: 14, marginBottom: 10 },
  dayRow: { paddingHorizontal: 16, paddingBottom: 4, gap: 7 },
  dayBtn: { width: 44, height: 62, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dayLetter: { fontSize: 10 },
  dayNum: { fontSize: 15 },
  activityDot: { width: 5, height: 5, borderRadius: 3 },
  empty: { alignItems: 'center', paddingVertical: 52, gap: 10 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: 20 },
  emptySub: { fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  graphWrap: { marginTop: 8, paddingHorizontal: 16 },
});
