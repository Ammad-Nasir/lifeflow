import { useState, useEffect, useCallback } from 'react';
import { Habit, HabitLog } from '../types';
import {
  getAllHabits,
  insertHabit,
  updateHabit,
  deleteHabit,
  getHabitLogsByMonth,
  toggleHabitLog,
  getHabitCount,
} from '../services/habitService';

const pad = (n: number) => String(n).padStart(2, '0');

export const useHabits = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const refresh = useCallback(() => {
    setIsLoading(true);
    try {
      const h = getAllHabits();
      const logs = getHabitLogsByMonth(currentYear, currentMonth);
      setHabits(h);
      setHabitLogs(logs);
    } finally {
      setIsLoading(false);
    }
  }, [currentYear, currentMonth]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addHabit = useCallback(
    (name: string, emoji: string): { success: boolean; error?: string } => {
      const count = getHabitCount();
      if (count >= 10) {
        return { success: false, error: 'Maximum 10 habits allowed.' };
      }
      insertHabit(name, emoji);
      refresh();
      return { success: true };
    },
    [refresh]
  );

  const editHabit = useCallback(
    (id: number, name: string, emoji: string) => {
      updateHabit(id, name, emoji);
      refresh();
    },
    [refresh]
  );

  const removeHabit = useCallback(
    (id: number) => {
      deleteHabit(id);
      refresh();
    },
    [refresh]
  );

  const toggleLog = useCallback(
    (habitId: number, date: string) => {
      toggleHabitLog(habitId, date);
      refresh();
    },
    [refresh]
  );

  const isCompleted = useCallback(
    (habitId: number, date: string): boolean => {
      return habitLogs.some(
        (l) => l.habitId === habitId && l.date === date && l.completed === 1
      );
    },
    [habitLogs]
  );

  const getDailyProgress = useCallback((): { day: number; percentage: number }[] => {
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateStr = `${currentYear}-${pad(currentMonth)}-${pad(day)}`;
      if (habits.length === 0) return { day, percentage: 0 };
      const completed = habitLogs.filter(
        (l) => l.date === dateStr && l.completed === 1
      ).length;
      return { day, percentage: Math.round((completed / habits.length) * 100) };
    });
  }, [habits, habitLogs, currentYear, currentMonth]);

  return {
    habits,
    habitLogs,
    isLoading,
    addHabit,
    editHabit,
    removeHabit,
    toggleLog,
    isCompleted,
    getDailyProgress,
    refresh,
    currentYear,
    currentMonth,
  };
};
