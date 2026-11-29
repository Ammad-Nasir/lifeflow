import { useState, useEffect, useCallback, useMemo } from 'react';
import { Transaction } from '../types';
import {
  getAllTransactions,
  getTransactionsByMonth,
  insertTransaction,
  updateTransaction,
  deleteTransaction,
  getMonthlyTotals,
  getCategoryBreakdown,
  getDailyBalanceForMonth,
} from '../services/expenseService';

export const useExpenses = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const refresh = useCallback(() => {
    setIsLoading(true);
    try {
      const all = getAllTransactions();
      setTransactions(all);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTransaction = useCallback(
    (
      type: 'income' | 'expense',
      amount: number,
      category: string,
      note: string,
      date: string
    ) => {
      insertTransaction(type, amount, category, note, date);
      refresh();
    },
    [refresh]
  );

  const editTransaction = useCallback(
    (
      id: number,
      type: 'income' | 'expense',
      amount: number,
      category: string,
      note: string,
      date: string
    ) => {
      updateTransaction(id, type, amount, category, note, date);
      refresh();
    },
    [refresh]
  );

  const removeTransaction = useCallback(
    (id: number) => {
      deleteTransaction(id);
      refresh();
    },
    [refresh]
  );

  const monthlyTotals = useMemo(
    () => getMonthlyTotals(currentYear, currentMonth),
    [transactions, currentYear, currentMonth]
  );

  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(currentYear, currentMonth),
    [transactions, currentYear, currentMonth]
  );

  const dailyBalance = useMemo(
    () => getDailyBalanceForMonth(currentYear, currentMonth),
    [transactions, currentYear, currentMonth]
  );

  const monthlyTransactions = useMemo(
    () => transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth;
    }),
    [transactions, currentYear, currentMonth]
  );

  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions]
  );

  return {
    transactions,
    monthlyTransactions,
    recentTransactions,
    isLoading,
    addTransaction,
    editTransaction,
    removeTransaction,
    monthlyTotals,
    categoryBreakdown,
    dailyBalance,
    refresh,
    currentYear,
    currentMonth,
  };
};
