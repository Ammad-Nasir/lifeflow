import React, { useState, useMemo, useCallback } from 'react';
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
import { useTheme } from '../../hooks/useTheme';
import { useExpenses } from '../../hooks/useExpenses';
import { BalanceCard } from '../../components/BalanceCard';
import { PieChart } from '../../components/PieChart';
import { MoneyFlowChart } from '../../components/MoneyFlowChart';
import { ExpenseCard } from '../../components/ExpenseCard';
import { AddExpenseModal } from '../../components/AddExpenseModal';
import { Transaction } from '../../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/icons';
import { Logo } from '../../components/Logo';
import { DebtCard } from '../../components/DebtCard';
import { AddDebtModal } from '../../components/AddDebtModal';
import { useDebts } from '../../hooks/useDebts';
import { Debt } from '../../types';

type View_ = 'dashboard' | 'transactions' | 'debts';
type Filter = 'all' | 'income' | 'expense';

export default function ExpensesScreen() {
  const { colors, currencySymbol } = useTheme();
  const {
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
  } = useExpenses();

  const [view, setView] = useState<View_>('dashboard');
  const [filter, setFilter] = useState<Filter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [debtModalVisible, setDebtModalVisible] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);

  const {
    activeDebts, settledDebts, isLoading: debtsLoading,
    refresh: refreshDebts, addDebt, editDebt, settleDebt, removeDebt,
    totalLent, totalBorrowed, netBalance,
  } = useDebts();

  useFocusEffect(useCallback(() => { refresh(); refreshDebts(); }, [refresh, refreshDebts]));

  const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long' });

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        if (filter === 'income') return t.type === 'income';
        if (filter === 'expense') return t.type === 'expense';
        return true;
      })
      .filter((t) => (categoryFilter ? t.category === categoryFilter : true));
  }, [transactions, filter, categoryFilter]);

  const allCategories = useMemo(() => {
    const cats = new Set(transactions.map((t) => t.category));
    return Array.from(cats);
  }, [transactions]);

  const openEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setModalVisible(true);
  };

  const handleSave = (
    type: 'income' | 'expense',
    amount: number,
    category: string,
    note: string,
    date: string
  ) => {
    if (editingTx) {
      editTransaction(editingTx.id, type, amount, category, note, date);
    } else {
      addTransaction(type, amount, category, note, date);
    }
  };

  const pieData = categoryBreakdown.map((c) => ({
    category: c.category,
    total: c.total,
    percentage: c.percentage,
  }));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.heroHeader, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.heroTopRow}>
          <View>
            <Logo size={28} showText textColor={colors.text} />
            <Text style={[styles.heroLabel, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
              {monthName} Balance
            </Text>
            <Text style={[
              styles.heroBalance,
              { color: monthlyTotals.balance >= 0 ? colors.income : colors.expense, fontFamily: 'Poppins_700Bold' }
            ]}>
              {currencySymbol}{Math.abs(monthlyTotals.balance).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              if (view === 'debts') { setEditingDebt(null); setDebtModalVisible(true); }
              else { setEditingTx(null); setModalVisible(true); }
            }}
            style={[styles.addBtn, { backgroundColor: view === 'debts' ? colors.accent : colors.primary }]}
          >
            <Text style={styles.addBtnTxt}>{view === 'debts' ? '+ Debt' : '+ Add'}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.chipRow}>
          <View style={[styles.chip, { backgroundColor: colors.income + '18', borderColor: colors.income + '50' }]}>
            <Text style={[styles.chipLabel, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>↑ Income</Text>
            <Text style={[styles.chipVal, { color: colors.income, fontFamily: 'Poppins_600SemiBold' }]}>
              {currencySymbol}{monthlyTotals.totalIncome.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={[styles.chip, { backgroundColor: colors.expense + '18', borderColor: colors.expense + '50' }]}>
            <Text style={[styles.chipLabel, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>↓ Expenses</Text>
            <Text style={[styles.chipVal, { color: colors.expense, fontFamily: 'Poppins_600SemiBold' }]}>
              {currencySymbol}{monthlyTotals.totalExpense.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={[styles.chip, { backgroundColor: colors.primary + '18', borderColor: colors.primary + '50' }]}>
            <Text style={[styles.chipLabel, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>Txns</Text>
            <Text style={[styles.chipVal, { color: colors.primary, fontFamily: 'Poppins_600SemiBold' }]}>
              {monthlyTransactions.length}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.viewToggle, { backgroundColor: colors.surface }]}>
        {([['dashboard','📊','Stats'], ['transactions','📋','Txns'], ['debts','🤝','Debts']] as [View_, string, string][]).map(([v, icon, lbl]) => (
          <TouchableOpacity
            key={v}
            onPress={() => setView(v)}
            style={[styles.viewBtn, { backgroundColor: view === v ? colors.card : 'transparent' }]}
          >
            <Text style={[styles.viewBtnTxt, { color: view === v ? colors.text : colors.textSecondary, fontFamily: view === v ? 'Poppins_700Bold' : 'Poppins_400Regular' }]}>
              {icon} {lbl}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 60 }} />
      ) : view === 'dashboard' ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.dashScroll}>
          <BalanceCard
            balance={monthlyTotals.balance}
            totalIncome={monthlyTotals.totalIncome}
            totalExpense={monthlyTotals.totalExpense}
            currencySymbol={currencySymbol}
          />

          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
            {monthName} Breakdown
          </Text>

          {pieData.length > 0 ? (
            <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <PieChart
                data={pieData}
                currencySymbol={currencySymbol}
                totalAmount={monthlyTotals.totalExpense}
              />
            </View>
          ) : (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={styles.emptyEmoji}>📊</Text>
              <Text style={[styles.emptyTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
                No expenses this month
              </Text>
            </View>
          )}

          <MoneyFlowChart data={dailyBalance} currencySymbol={currencySymbol} />

          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
            Recent Transactions
          </Text>

          {recentTransactions.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={styles.emptyEmoji}>💳</Text>
              <Text style={[styles.emptyTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
                No transactions yet
              </Text>
            </View>
          ) : (
            <>
              {recentTransactions.map((tx) => (
                <ExpenseCard
                  key={tx.id}
                  transaction={tx}
                  currencySymbol={currencySymbol}
                  onEdit={() => openEdit(tx)}
                  onDelete={() => removeTransaction(tx.id)}
                />
              ))}
              {transactions.length > 5 && (
                <TouchableOpacity
                  onPress={() => setView('transactions')}
                  style={[styles.viewAllBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <Text style={[styles.viewAllTxt, { color: colors.primary, fontFamily: 'Poppins_600SemiBold' }]}>
                    View All {transactions.length} Transactions
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      ) : view === 'debts' ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <View style={[styles.debtSummaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.debtSummaryRow}>
              <View style={styles.debtSummaryItem}>
                <Text style={[styles.debtSummaryLabel, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>Others Owe You</Text>
                <Text style={[styles.debtSummaryVal, { color: colors.income, fontFamily: 'Poppins_700Bold' }]}>{currencySymbol}{totalLent.toLocaleString()}</Text>
              </View>
              <View style={[styles.debtDivider, { backgroundColor: colors.border }]} />
              <View style={styles.debtSummaryItem}>
                <Text style={[styles.debtSummaryLabel, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>You Owe Others</Text>
                <Text style={[styles.debtSummaryVal, { color: colors.expense, fontFamily: 'Poppins_700Bold' }]}>{currencySymbol}{totalBorrowed.toLocaleString()}</Text>
              </View>
              <View style={[styles.debtDivider, { backgroundColor: colors.border }]} />
              <View style={styles.debtSummaryItem}>
                <Text style={[styles.debtSummaryLabel, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>Net Balance</Text>
                <Text style={[styles.debtSummaryVal, { color: netBalance >= 0 ? colors.income : colors.expense, fontFamily: 'Poppins_700Bold' }]}>
                  {netBalance >= 0 ? '+' : ''}{currencySymbol}{netBalance.toLocaleString()}
                </Text>
              </View>
            </View>
            <Text style={[styles.debtHint, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
              ← Swipe to settle  ·  Swipe → to delete  ·  Tap to edit
            </Text>
          </View>

          {activeDebts.length > 0 && (
            <Text style={[styles.debtGroupLabel, { color: colors.textSecondary, fontFamily: 'Poppins_600SemiBold' }]}>Active</Text>
          )}
          {activeDebts.map((debt) => (
            <DebtCard
              key={debt.id}
              debt={debt}
              currencySymbol={currencySymbol}
              onEdit={() => { setEditingDebt(debt); setDebtModalVisible(true); }}
              onDelete={() => removeDebt(debt.id)}
              onSettle={() => settleDebt(debt.id)}
            />
          ))}

          {settledDebts.length > 0 && (
            <Text style={[styles.debtGroupLabel, { color: colors.textMuted, fontFamily: 'Poppins_600SemiBold' }]}>Settled</Text>
          )}
          {settledDebts.map((debt) => (
            <DebtCard
              key={debt.id}
              debt={debt}
              currencySymbol={currencySymbol}
              onEdit={() => {}}
              onDelete={() => removeDebt(debt.id)}
              onSettle={() => {}}
            />
          ))}

          {activeDebts.length === 0 && settledDebts.length === 0 && (
            <View style={styles.emptyCenter}>
              <Text style={styles.emptyEmoji}>🤝</Text>
              <Text style={[styles.emptyTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>No debts tracked yet</Text>
              <Text style={[styles.emptySubTxt, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>Tap "+ Debt" to track money you lent or borrowed</Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={styles.flex}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {(['all', 'income', 'expense'] as Filter[]).map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.filterBtn,
                  {
                    backgroundColor: filter === f ? colors.primary : colors.surface,
                    borderColor: filter === f ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterTxt,
                    {
                      color: filter === f ? '#fff' : colors.textSecondary,
                      fontFamily: 'Poppins_500Medium',
                    },
                  ]}
                >
                  {f === 'all' ? 'All' : f === 'income' ? '💰 Income' : '💸 Expense'}
                </Text>
              </TouchableOpacity>
            ))}
            <View style={[styles.filterSep, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              onPress={() => setCategoryFilter(null)}
              style={[
                styles.filterBtn,
                {
                  backgroundColor: !categoryFilter ? colors.accent : colors.surface,
                  borderColor: !categoryFilter ? colors.accent : colors.border,
                },
              ]}
            >
              <Text style={[styles.filterTxt, { color: !categoryFilter ? '#fff' : colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
                All Categories
              </Text>
            </TouchableOpacity>
            {allCategories.map((cat) => {
              const catInfo = { ...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES }[cat] || { emoji: '📦' };
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
                  style={[
                    styles.filterBtn,
                    {
                      backgroundColor: categoryFilter === cat ? colors.primary : colors.surface,
                      borderColor: categoryFilter === cat ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.filterTxt, { color: categoryFilter === cat ? '#fff' : colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
                    {catInfo.emoji} {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {filteredTransactions.length === 0 ? (
            <View style={styles.emptyCenter}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={[styles.emptyTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
                No transactions found
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredTransactions}
              keyExtractor={(t) => String(t.id)}
              renderItem={({ item }) => (
                <ExpenseCard
                  transaction={item}
                  currencySymbol={currencySymbol}
                  onEdit={() => openEdit(item)}
                  onDelete={() => removeTransaction(item.id)}
                />
              )}
              contentContainerStyle={{ paddingVertical: 8, paddingBottom: 24 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      )}

      <AddExpenseModal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); setEditingTx(null); }}
        onSave={handleSave}
        editingTransaction={editingTx}
        currencySymbol={currencySymbol}
      />
      <AddDebtModal
        visible={debtModalVisible}
        onClose={() => { setDebtModalVisible(false); setEditingDebt(null); }}
        onSave={(personName, amount, type, note, date) => {
          if (editingDebt) editDebt(editingDebt.id, personName, amount, type, note, date);
          else addDebt(personName, amount, type, note, date);
        }}
        editingDebt={editingDebt}
        currencySymbol={currencySymbol}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  heroHeader: { marginHorizontal: 16, marginTop: 12, marginBottom: 10, borderRadius: 22, borderWidth: 1, padding: 18, gap: 14 },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  heroLabel: { fontSize: 12, marginBottom: 2 },
  heroBalance: { fontSize: 32 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, borderRadius: 12, borderWidth: 1, paddingVertical: 8, paddingHorizontal: 10, gap: 2 },
  chipLabel: { fontSize: 10 },
  chipVal: { fontSize: 13 },
  addBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14 },
  addBtnTxt: { color: '#fff', fontSize: 14, fontFamily: 'Poppins_600SemiBold' },
  viewToggle: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
    gap: 4,
  },
  viewBtn: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  viewBtnTxt: { fontSize: 13 },
  dashScroll: { paddingHorizontal: 16, paddingTop: 4, gap: 14 },
  sectionTitle: { fontSize: 16, marginTop: 4 },
  chartCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyCenter: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyTxt: { fontSize: 15 },
  emptySubTxt: { fontSize: 13, textAlign: 'center', paddingHorizontal: 32 },
  debtSummaryCard: { marginHorizontal: 16, marginTop: 8, marginBottom: 4, borderRadius: 20, borderWidth: 1, padding: 18, gap: 12 },
  debtSummaryRow: { flexDirection: 'row', alignItems: 'center' },
  debtSummaryItem: { flex: 1, alignItems: 'center', gap: 4 },
  debtSummaryLabel: { fontSize: 10, textAlign: 'center' },
  debtSummaryVal: { fontSize: 18 },
  debtDivider: { width: 1, height: 40, marginHorizontal: 4 },
  debtHint: { fontSize: 11, textAlign: 'center' },
  debtGroupLabel: { fontSize: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
  viewAllBtn: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  viewAllTxt: { fontSize: 14 },
  filterRow: { paddingHorizontal: 16, paddingVertical: 8, gap: 8, alignItems: 'center' },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTxt: { fontSize: 13 },
  filterSep: { width: 1, height: 24, marginHorizontal: 4 },
});
