import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = (): SQLite.SQLiteDatabase => {
  if (_db) return _db;
  _db = SQLite.openDatabaseSync('lifeflow.db');
  return _db;
};

export const initDatabase = (): void => {
  const db = getDatabase();

  db.execSync(`PRAGMA journal_mode=WAL;`);
  db.execSync(`PRAGMA foreign_keys=ON;`);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      emoji TEXT NOT NULL DEFAULT '⭐',
      createdAt TEXT NOT NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS habit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habitId INTEGER NOT NULL,
      date TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE,
      UNIQUE(habitId, date)
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      note TEXT DEFAULT '',
      date TEXT NOT NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS debts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      personName TEXT NOT NULL,
      amount REAL NOT NULL,
      type TEXT NOT NULL,
      note TEXT DEFAULT '',
      date TEXT NOT NULL,
      settled INTEGER NOT NULL DEFAULT 0
    );
  `);
};

export const clearHabitsData = (): void => {
  const db = getDatabase();
  db.execSync(`DELETE FROM habit_logs;`);
  db.execSync(`DELETE FROM habits;`);
};

export const clearExpensesData = (): void => {
  const db = getDatabase();
  db.execSync(`DELETE FROM transactions;`);
};
