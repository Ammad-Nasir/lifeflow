import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/icons';
import { Transaction } from '../types';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (
    type: 'income' | 'expense',
    amount: number,
    category: string,
    note: string,
    date: string
  ) => void;
  editingTransaction?: Transaction | null;
  currencySymbol: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatDisplayDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const changeDate = (dateStr: string, delta: number) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + delta);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const AddExpenseModal: React.FC<Props> = ({
  visible,
  onClose,
  onSave,
  editingTransaction,
  currencySymbol,
}) => {
  const { colors } = useTheme();
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [errors, setErrors] = useState<{ amount?: string; category?: string }>({});
  const slideAnim = useRef(new Animated.Value(0)).current;

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const defaultCategory = type === 'expense' ? 'Food' : 'Salary';

  useEffect(() => {
    if (visible) {
      if (editingTransaction) {
        setType(editingTransaction.type);
        setAmount(String(editingTransaction.amount));
        setCategory(editingTransaction.category);
        setNote(editingTransaction.note || '');
        setDate(editingTransaction.date);
      } else {
        setType('expense');
        setAmount('');
        setCategory('');
        setNote('');
        setDate(today());
      }
      setErrors({});
      Animated.spring(slideAnim, {
        toValue: 1,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [visible, editingTransaction]);

  useEffect(() => {
    if (!editingTransaction) setCategory('');
  }, [type]);

  const selectedCategory = category || defaultCategory;

  const handleSave = async () => {
    const newErrors: { amount?: string; category?: string } = {};
    const parsed = parseFloat(amount.replace(/,/g, ''));
    if (!amount || isNaN(parsed) || parsed <= 0) {
      newErrors.amount = 'Enter a valid amount.';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSave(type, parsed, selectedCategory, note.trim(), date);
    onClose();
  };

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [700, 0],
  });

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View
          style={[styles.sheet, { backgroundColor: colors.card, transform: [{ translateY }] }]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </Text>

          <View style={[styles.typeRow, { backgroundColor: colors.surface }]}>
            {(['expense', 'income'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setType(t)}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor:
                      type === t
                        ? t === 'expense' ? colors.expense : colors.income
                        : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.typeTxt,
                    {
                      color: type === t ? '#fff' : colors.textSecondary,
                      fontFamily: 'Poppins_600SemiBold',
                    },
                  ]}
                >
                  {t === 'expense' ? '💸 Expense' : '💰 Income'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
              Amount ({currencySymbol})
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBg,
                  color: colors.text,
                  borderColor: errors.amount ? colors.expense : colors.border,
                  fontFamily: 'Poppins_400Regular',
                },
              ]}
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={(t) => { setAmount(t); setErrors((e) => ({ ...e, amount: undefined })); }}
            />
            {errors.amount ? (
              <Text style={[styles.err, { color: colors.expense }]}>{errors.amount}</Text>
            ) : null}

            <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
              Category
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.catScroll}
              keyboardShouldPersistTaps="handled"
            >
              {Object.entries(categories).map(([key, val]) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => setCategory(key)}
                  style={[
                    styles.catBtn,
                    {
                      backgroundColor:
                        selectedCategory === key ? colors.primary + '22' : colors.inputBg,
                      borderColor:
                        selectedCategory === key ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text style={styles.catEmoji}>{val.emoji}</Text>
                  <Text
                    style={[
                      styles.catName,
                      {
                        color: selectedCategory === key ? colors.primary : colors.textSecondary,
                        fontFamily: 'Poppins_500Medium',
                      },
                    ]}
                  >
                    {key}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
              Note (optional)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBg,
                  color: colors.text,
                  borderColor: colors.border,
                  fontFamily: 'Poppins_400Regular',
                },
              ]}
              placeholder="Add a note..."
              placeholderTextColor={colors.textMuted}
              value={note}
              onChangeText={setNote}
              maxLength={60}
            />

            <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
              Date
            </Text>
            <View style={[styles.dateRow, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <TouchableOpacity onPress={() => setDate(changeDate(date, -1))} style={styles.dateArrow}>
                <Text style={[styles.dateArrowTxt, { color: colors.primary }]}>◀</Text>
              </TouchableOpacity>
              <Text style={[styles.dateTxt, { color: colors.text, fontFamily: 'Poppins_500Medium' }]}>
                {formatDisplayDate(date)}
              </Text>
              <TouchableOpacity onPress={() => setDate(changeDate(date, 1))} style={styles.dateArrow}>
                <Text style={[styles.dateArrowTxt, { color: colors.primary }]}>▶</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.buttons}>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.btn, { backgroundColor: colors.surface }]}
              >
                <Text style={[styles.btnTxt, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                style={[
                  styles.btn,
                  { backgroundColor: type === 'expense' ? colors.expense : colors.income },
                ]}
              >
                <Text style={[styles.btnTxt, { color: '#fff', fontFamily: 'Poppins_600SemiBold' }]}>
                  {editingTransaction ? 'Update' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 36,
    paddingTop: 12,
    maxHeight: '90%',
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  title: { fontSize: 20, marginBottom: 16 },
  typeRow: { flexDirection: 'row', borderRadius: 12, padding: 4, marginBottom: 18, gap: 4 },
  typeBtn: { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  typeTxt: { fontSize: 14 },
  label: { fontSize: 13, marginBottom: 8, marginTop: 14 },
  input: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  err: { fontSize: 11, marginTop: 3, fontFamily: 'Poppins_400Regular' },
  catScroll: { marginBottom: 4 },
  catBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1.5,
    gap: 4,
    minWidth: 70,
  },
  catEmoji: { fontSize: 20 },
  catName: { fontSize: 11 },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  dateArrow: { paddingHorizontal: 12 },
  dateArrowTxt: { fontSize: 16 },
  dateTxt: { flex: 1, textAlign: 'center', fontSize: 14 },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 22 },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnTxt: { fontSize: 15 },
});
