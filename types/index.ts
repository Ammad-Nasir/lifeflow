export interface Habit {
  id: number;
  name: string;
  emoji: string;
  createdAt: string;
}

export interface HabitLog {
  id: number;
  habitId: number;
  date: string;
  completed: number;
}

export interface Transaction {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  note: string | null;
  date: string;
}

export interface Debt {
  id: number;
  personName: string;
  amount: number;
  type: 'lent' | 'borrowed';
  note: string | null;
  date: string;
  settled: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  currency: string;
}

export type Theme = 'dark' | 'light';

export type Currency = 'PKR' | 'USD' | 'EUR' | 'GBP' | 'AED';

export const CURRENCIES: { code: Currency; symbol: string; name: string }[] = [
  { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
];
