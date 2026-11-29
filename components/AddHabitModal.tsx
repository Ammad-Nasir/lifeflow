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
import { HABIT_EMOJIS } from '../constants/icons';
import { Habit } from '../types';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string, emoji: string) => void;
  editingHabit?: Habit | null;
}

export const AddHabitModal: React.FC<Props> = ({ visible, onClose, onSave, editingHabit }) => {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('💪');
  const [error, setError] = useState('');
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      if (editingHabit) {
        setName(editingHabit.name);
        setEmoji(editingHabit.emoji);
      } else {
        setName('');
        setEmoji('💪');
      }
      setError('');
      Animated.spring(slideAnim, {
        toValue: 1,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, editingHabit]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Habit name is required.');
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSave(name.trim(), emoji);
    onClose();
  };

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [500, 0],
  });

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, transform: [{ translateY }] },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
            {editingHabit ? 'Edit Habit' : 'New Habit'}
          </Text>

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
            Name
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBg,
                color: colors.text,
                borderColor: error ? colors.expense : colors.border,
                fontFamily: 'Poppins_400Regular',
              },
            ]}
            placeholder="e.g. Morning Run"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={(t) => { setName(t); setError(''); }}
            maxLength={30}
          />
          {error ? (
            <Text style={[styles.error, { color: colors.expense, fontFamily: 'Poppins_400Regular' }]}>
              {error}
            </Text>
          ) : null}

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
            Pick an Emoji
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiRow}>
            {HABIT_EMOJIS.map((e) => (
              <TouchableOpacity
                key={e}
                onPress={() => setEmoji(e)}
                style={[
                  styles.emojiBtn,
                  {
                    backgroundColor: emoji === e ? colors.primary + '33' : colors.inputBg,
                    borderColor: emoji === e ? colors.primary : 'transparent',
                  },
                ]}
              >
                <Text style={styles.emojiChar}>{e}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.buttons}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.btn, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.btnText, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.btn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.btnText, { color: '#fff', fontFamily: 'Poppins_600SemiBold' }]}>
                {editingHabit ? 'Update' : 'Add Habit'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 36,
    paddingTop: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 4,
  },
  error: {
    fontSize: 12,
    marginBottom: 12,
    marginTop: 2,
  },
  emojiRow: {
    marginBottom: 24,
    flexGrow: 0,
  },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1.5,
  },
  emojiChar: {
    fontSize: 22,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  btn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnText: {
    fontSize: 15,
  },
});
