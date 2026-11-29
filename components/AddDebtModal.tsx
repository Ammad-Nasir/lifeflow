import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Debt } from '../types';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (
    personName: string,
    amount: number,
    type: 'lent' | 'borrowed',
    note: string,
    date: string
  ) => void;
  editingDebt: Debt | null;
  currencySymbol: string;
}

const today = () => new Date().toISOString().split('T')[0];

export const AddDebtModal: React.FC<Props> = ({
  visible,
  onClose,
  onSave,
  editingDebt,
  currencySymbol,
}) => {
  const { colors } = useTheme();
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'lent' | 'borrowed'>('lent');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [errors, setErrors] = useState<{ personName?: string; amount?: string }>({});

  useEffect(() => {
    if (editingDebt) {
      setPersonName(editingDebt.personName);
      setAmount(String(editingDebt.amount));
      setType(editingDebt.type);
      setNote(editingDebt.note || '');
      setDate(editingDebt.date);
    } else {
      setPersonName('');
      setAmount('');
      setType('lent');
      setNote('');
      setDate(today());
    }
    setErrors({});
  }, [editingDebt, visible]);

  const handleSave = () => {
    const newErrors: typeof errors = {};
    if (!personName.trim()) newErrors.personName = 'Person name is required';
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) newErrors.amount = 'Enter a valid amount';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave(personName.trim(), parsed, type, note.trim(), date);
    onClose();
  };

  const formatDisplayDate = (d: string) => {
    if (!d) return '';
    const parts = d.split('-');
    if (parts.length !== 3) return d;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(parts[1]) - 1]} ${parts[2]}, ${parts[0]}`;
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.flex, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.cancel, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>
            {editingDebt ? 'Edit Debt' : 'Add Debt'}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.save, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>Type</Text>
          <View style={[styles.typeToggle, { backgroundColor: colors.surface }]}>
            {(['lent', 'borrowed'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setType(t)}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor: type === t
                      ? (t === 'lent' ? colors.income : colors.expense)
                      : 'transparent',
                  },
                ]}
              >
                <Text style={[
                  styles.typeTxt,
                  {
                    color: type === t ? '#fff' : colors.textSecondary,
                    fontFamily: type === t ? 'Poppins_700Bold' : 'Poppins_400Regular',
                  },
                ]}>
                  {t === 'lent' ? '↗ I Lent' : '↙ I Borrowed'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.typeHint, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
            {type === 'lent' ? 'They owe you money' : 'You owe them money'}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>Person Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: errors.personName ? colors.expense : colors.border, fontFamily: 'Poppins_400Regular' }]}
            placeholder="e.g. Ahmed, Sara..."
            placeholderTextColor={colors.textMuted}
            value={personName}
            onChangeText={(v) => { setPersonName(v); setErrors((e) => ({ ...e, personName: undefined })); }}
            autoCapitalize="words"
          />
          {errors.personName ? <Text style={[styles.errTxt, { color: colors.expense }]}>{errors.personName}</Text> : null}

          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>Amount ({currencySymbol}) *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: errors.amount ? colors.expense : colors.border, fontFamily: 'Poppins_400Regular' }]}
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={(v) => { setAmount(v); setErrors((e) => ({ ...e, amount: undefined })); }}
          />
          {errors.amount ? <Text style={[styles.errTxt, { color: colors.expense }]}>{errors.amount}</Text> : null}

          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>Note (optional)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border, fontFamily: 'Poppins_400Regular' }]}
            placeholder="What's it for?"
            placeholderTextColor={colors.textMuted}
            value={note}
            onChangeText={setNote}
          />

          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>Date</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border, fontFamily: 'Poppins_400Regular' }]}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            value={date}
            onChangeText={setDate}
            keyboardType="numeric"
          />
          <Text style={[styles.dateHint, { color: colors.textMuted, fontFamily: 'Poppins_400Regular' }]}>
            {formatDisplayDate(date)}
          </Text>

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: type === 'lent' ? colors.income : colors.expense }]}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Text style={[styles.saveBtnTxt, { fontFamily: 'Poppins_700Bold' }]}>
              {editingDebt ? 'Update Debt' : type === 'lent' ? '↗ Add Lent' : '↙ Add Borrowed'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  cancel: { fontSize: 15 },
  title: { fontSize: 17 },
  save: { fontSize: 15 },
  scroll: { padding: 20, gap: 4 },
  label: { fontSize: 13, marginTop: 14, marginBottom: 6 },
  typeToggle: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  typeBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  typeTxt: { fontSize: 14 },
  typeHint: { fontSize: 12, marginTop: 4 },
  input: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  errTxt: { fontSize: 12, marginTop: 4, fontFamily: 'Poppins_400Regular' },
  dateHint: { fontSize: 12, marginTop: 4 },
  saveBtn: { borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  saveBtnTxt: { color: '#fff', fontSize: 16 },
});
