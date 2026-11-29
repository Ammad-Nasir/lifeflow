import { useState, useCallback } from 'react';
import { getDatabase } from '../services/db';
import { Debt } from '../types';

const today = () => new Date().toISOString().split('T')[0];

export function useDebts() {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(() => {
    setIsLoading(true);
    try {
      const db = getDatabase();
      const rows = db.getAllSync<Debt>(
        `SELECT * FROM debts ORDER BY settled ASC, date DESC;`
      );
      setDebts(rows);
    } catch (e) {
      console.error('useDebts fetch error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addDebt = useCallback(
    (personName: string, amount: number, type: 'lent' | 'borrowed', note: string, date: string) => {
      try {
        const db = getDatabase();
        db.runSync(
          `INSERT INTO debts (personName, amount, type, note, date, settled) VALUES (?, ?, ?, ?, ?, 0);`,
          [personName.trim(), amount, type, note.trim(), date]
        );
        refresh();
      } catch (e) {
        console.error('addDebt error:', e);
      }
    },
    [refresh]
  );

  const editDebt = useCallback(
    (id: number, personName: string, amount: number, type: 'lent' | 'borrowed', note: string, date: string) => {
      try {
        const db = getDatabase();
        db.runSync(
          `UPDATE debts SET personName=?, amount=?, type=?, note=?, date=? WHERE id=?;`,
          [personName.trim(), amount, type, note.trim(), date, id]
        );
        refresh();
      } catch (e) {
        console.error('editDebt error:', e);
      }
    },
    [refresh]
  );

  const settleDebt = useCallback(
    (id: number) => {
      try {
        const db = getDatabase();
        db.runSync(`UPDATE debts SET settled=1 WHERE id=?;`, [id]);
        refresh();
      } catch (e) {
        console.error('settleDebt error:', e);
      }
    },
    [refresh]
  );

  const removeDebt = useCallback(
    (id: number) => {
      try {
        const db = getDatabase();
        db.runSync(`DELETE FROM debts WHERE id=?;`, [id]);
        refresh();
      } catch (e) {
        console.error('removeDebt error:', e);
      }
    },
    [refresh]
  );

  const activeDebts = debts.filter((d) => !d.settled);
  const settledDebts = debts.filter((d) => d.settled);

  const totalLent = activeDebts
    .filter((d) => d.type === 'lent')
    .reduce((sum, d) => sum + d.amount, 0);

  const totalBorrowed = activeDebts
    .filter((d) => d.type === 'borrowed')
    .reduce((sum, d) => sum + d.amount, 0);

  const netBalance = totalLent - totalBorrowed;

  return {
    debts,
    activeDebts,
    settledDebts,
    isLoading,
    refresh,
    addDebt,
    editDebt,
    settleDebt,
    removeDebt,
    totalLent,
    totalBorrowed,
    netBalance,
  };
}
