import { getDatabase } from './db';
import { Transaction } from '../types';

export const getAllTransactions = (): Transaction[] => {
  const db = getDatabase();
  return db.getAllSync<Transaction>(
    'SELECT * FROM transactions ORDER BY date DESC, id DESC'
  );
};

export const getTransactionsByMonth = (year: number, month: number): Transaction[] => {
  const db = getDatabase();
  const monthStr = `${year}-${String(month).padStart(2, '0')}`;
  return db.getAllSync<Transaction>(
    "SELECT * FROM transactions WHERE date LIKE ? || '%' ORDER BY date DESC, id DESC",
    [monthStr]
  );
};

export const insertTransaction = (
  type: 'income' | 'expense',
  amount: number,
  category: string,
  note: string,
  date: string
): number => {
  const db = getDatabase();
  const result = db.runSync(
    'INSERT INTO transactions (type, amount, category, note, date) VALUES (?, ?, ?, ?, ?)',
    [type, amount, category, note, date]
  );
  return result.lastInsertRowId;
};

export const updateTransaction = (
  id: number,
  type: 'income' | 'expense',
  amount: number,
  category: string,
  note: string,
  date: string
): void => {
  const db = getDatabase();
  db.runSync(
    'UPDATE transactions SET type = ?, amount = ?, category = ?, note = ?, date = ? WHERE id = ?',
    [type, amount, category, note, date, id]
  );
};

export const deleteTransaction = (id: number): void => {
  const db = getDatabase();
  db.runSync('DELETE FROM transactions WHERE id = ?', [id]);
};

export const getMonthlyTotals = (
  year: number,
  month: number
): { totalIncome: number; totalExpense: number; balance: number } => {
  const transactions = getTransactionsByMonth(year, month);
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
};

export const getCategoryBreakdown = (
  year: number,
  month: number
): { category: string; total: number; percentage: number }[] => {
  const transactions = getTransactionsByMonth(year, month);
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  const grouped: Record<string, number> = {};
  expenses.forEach((t) => {
    grouped[t.category] = (grouped[t.category] || 0) + t.amount;
  });

  return Object.entries(grouped)
    .map(([category, total]) => ({
      category,
      total,
      percentage: totalExpense > 0 ? Math.round((total / totalExpense) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);
};

export const getDailyBalanceForMonth = (
  year: number,
  month: number
): { day: number; income: number; expense: number; balance: number }[] => {
  const daysInMonth = new Date(year, month, 0).getDate();
  const transactions = getTransactionsByMonth(year, month);
  const result = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTx = transactions.filter((t) => t.date === dateStr);
    const income = dayTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = dayTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    result.push({ day, income, expense, balance: income - expense });
  }

  return result;
};
