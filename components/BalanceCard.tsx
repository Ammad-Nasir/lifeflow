import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface Props {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  currencySymbol: string;
}

export const BalanceCard: React.FC<Props> = ({
  balance,
  totalIncome,
  totalExpense,
  currencySymbol,
}) => {
  const { colors } = useTheme();
  const isPositive = balance >= 0;
  const total = totalIncome + totalExpense;
  const incomeRatio = total > 0 ? totalIncome / total : 0;
  const expenseRatio = total > 0 ? totalExpense / total : 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
        Total Balance
      </Text>
      <Text
        style={[
          styles.balance,
          {
            color: isPositive ? colors.income : colors.expense,
            fontFamily: 'Poppins_600SemiBold',
          },
        ]}
      >
        {isPositive ? '+' : ''}{currencySymbol} {Math.abs(balance).toLocaleString()}
      </Text>

      <View style={styles.row}>
        <View style={styles.col}>
          <View style={styles.dotRow}>
            <View style={[styles.dot, { backgroundColor: colors.income }]} />
            <Text style={[styles.colLabel, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              Income
            </Text>
          </View>
          <Text style={[styles.colAmount, { color: colors.income, fontFamily: 'Poppins_600SemiBold' }]}>
            {currencySymbol} {totalIncome.toLocaleString()}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.col}>
          <View style={styles.dotRow}>
            <View style={[styles.dot, { backgroundColor: colors.expense }]} />
            <Text style={[styles.colLabel, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              Expenses
            </Text>
          </View>
          <Text style={[styles.colAmount, { color: colors.expense, fontFamily: 'Poppins_600SemiBold' }]}>
            {currencySymbol} {totalExpense.toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={[styles.barContainer, { backgroundColor: colors.surface }]}>
        <View style={[styles.barIncome, { flex: incomeRatio, backgroundColor: colors.income }]} />
        <View style={[styles.barExpense, { flex: expenseRatio, backgroundColor: colors.expense }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  label: {
    fontSize: 12,
  },
  balance: {
    fontSize: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  col: {
    flex: 1,
    gap: 4,
  },
  dotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  colLabel: {
    fontSize: 12,
  },
  colAmount: {
    fontSize: 15,
  },
  divider: {
    width: 1,
    height: 36,
  },
  barContainer: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barIncome: {
    height: 6,
  },
  barExpense: {
    height: 6,
  },
});
