import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, ThemeColors } from '../constants/colors';
import { Theme, Currency } from '../types';

const THEME_KEY = 'lifeflow_theme';
const CURRENCY_KEY = 'lifeflow_currency';

interface ThemeContextValue {
  theme: Theme;
  colors: ThemeColors;
  toggleTheme: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  currencySymbol: string;
}

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  PKR: 'Rs',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'AED',
};

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  colors: COLORS.dark,
  toggleTheme: () => {},
  currency: 'PKR',
  setCurrency: () => {},
  currencySymbol: 'Rs',
});

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [currency, setCurrencyState] = useState<Currency>('PKR');

  useEffect(() => {
    const load = async () => {
      const [savedTheme, savedCurrency] = await Promise.all([
        AsyncStorage.getItem(THEME_KEY),
        AsyncStorage.getItem(CURRENCY_KEY),
      ]);
      if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);
      if (savedCurrency) setCurrencyState(savedCurrency as Currency);
    };
    load();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem(THEME_KEY, next);
      return next;
    });
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    AsyncStorage.setItem(CURRENCY_KEY, c);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colors: COLORS[theme],
        toggleTheme,
        currency,
        setCurrency,
        currencySymbol: CURRENCY_SYMBOLS[currency],
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
