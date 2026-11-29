import { getDatabase } from './db';
import { Habit, HabitLog } from '../types';

export const getAllHabits = (): Habit[] => {
  const db = getDatabase();
  return db.getAllSync<Habit>('SELECT * FROM habits ORDER BY id ASC');
};

export const insertHabit = (name: string, emoji: string): number => {
  const db = getDatabase();
  const now = new Date().toISOString();
  const result = db.runSync(
    'INSERT INTO habits (name, emoji, createdAt) VALUES (?, ?, ?)',
    [name, emoji, now]
  );
  return result.lastInsertRowId;
};

export const updateHabit = (id: number, name: string, emoji: string): void => {
  const db = getDatabase();
  db.runSync('UPDATE habits SET name = ?, emoji = ? WHERE id = ?', [name, emoji, id]);
};

export const deleteHabit = (id: number): void => {
  const db = getDatabase();
  db.runSync('DELETE FROM habits WHERE id = ?', [id]);
};

export const getHabitLogsByMonth = (year: number, month: number): HabitLog[] => {
  const db = getDatabase();
  const monthStr = `${year}-${String(month).padStart(2, '0')}`;
  return db.getAllSync<HabitLog>(
    "SELECT * FROM habit_logs WHERE date LIKE ? || '%'",
    [monthStr]
  );
};

export const getHabitLogsForDate = (date: string): HabitLog[] => {
  const db = getDatabase();
  return db.getAllSync<HabitLog>('SELECT * FROM habit_logs WHERE date = ?', [date]);
};

export const toggleHabitLog = (habitId: number, date: string): void => {
  const db = getDatabase();
  const existing = db.getFirstSync<HabitLog>(
    'SELECT * FROM habit_logs WHERE habitId = ? AND date = ?',
    [habitId, date]
  );
  if (existing) {
    const newCompleted = existing.completed === 1 ? 0 : 1;
    db.runSync(
      'UPDATE habit_logs SET completed = ? WHERE habitId = ? AND date = ?',
      [newCompleted, habitId, date]
    );
  } else {
    db.runSync(
      'INSERT INTO habit_logs (habitId, date, completed) VALUES (?, ?, 1)',
      [habitId, date]
    );
  }
};

export const isHabitCompleted = (habitId: number, date: string): boolean => {
  const db = getDatabase();
  const log = db.getFirstSync<HabitLog>(
    'SELECT * FROM habit_logs WHERE habitId = ? AND date = ?',
    [habitId, date]
  );
  return log?.completed === 1;
};

export const getHabitCount = (): number => {
  const db = getDatabase();
  const result = db.getFirstSync<{ count: number }>('SELECT COUNT(*) as count FROM habits');
  return result?.count ?? 0;
};
