import React, { useState, useContext, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { AuthContext } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';

const validateEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function SignupScreen() {
  const { colors } = useTheme();
  const { signup } = useContext(AuthContext);
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleSignup = async () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required.';
    if (!email.trim()) newErrors.email = 'Email is required.';
    else if (!validateEmail(email)) newErrors.email = 'Enter a valid email.';
    if (!password) newErrors.password = 'Password is required.';
    else if (password.length < 6) newErrors.password = 'At least 6 characters.';
    if (!confirm) newErrors.confirm = 'Please confirm your password.';
    else if (password !== confirm) newErrors.confirm = 'Passwords do not match.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      shake();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setLoading(true);
    const result = await signup(name.trim(), email.trim(), password);
    setLoading(false);

    if (!result.success) {
      setErrors({ general: result.error || 'Sign up failed.' });
      shake();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const clearErr = (key: string) => setErrors((e) => { const n = { ...e }; delete n[key]; delete n.general; return n; });

  const fields = [
    { key: 'name', label: 'Full Name', placeholder: 'Your Name', value: name, setValue: setName, secure: false, keyboard: 'default' as const },
    { key: 'email', label: 'Email', placeholder: 'you@example.com', value: email, setValue: setEmail, secure: false, keyboard: 'email-address' as const },
    { key: 'password', label: 'Password', placeholder: '••••••••', value: password, setValue: setPassword, secure: true, keyboard: 'default' as const },
    { key: 'confirm', label: 'Confirm Password', placeholder: '••••••••', value: confirm, setValue: setConfirm, secure: true, keyboard: 'default' as const },
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>🌊</Text>
          <Text style={[styles.appName, { color: colors.primary, fontFamily: 'Poppins_600SemiBold' }]}>
            LifeFlow
          </Text>
        </View>

        <Animated.View style={[styles.form, { transform: [{ translateX: shakeAnim }] }]}>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
            Create Account
          </Text>

          {errors.general ? (
            <View style={[styles.alertBox, { backgroundColor: colors.expense + '22', borderColor: colors.expense }]}>
              <Text style={[styles.alertTxt, { color: colors.expense, fontFamily: 'Poppins_400Regular' }]}>
                {errors.general}
              </Text>
            </View>
          ) : null}

          {fields.map((f) => (
            <View key={f.key}>
              <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
                {f.label}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBg,
                    color: colors.text,
                    borderColor: errors[f.key] ? colors.expense : colors.border,
                    fontFamily: 'Poppins_400Regular',
                  },
                ]}
                placeholder={f.placeholder}
                placeholderTextColor={colors.textMuted}
                secureTextEntry={f.secure}
                keyboardType={f.keyboard}
                autoCapitalize={f.key === 'name' ? 'words' : 'none'}
                value={f.value}
                onChangeText={(t) => { f.setValue(t); clearErr(f.key); }}
              />
              {errors[f.key] ? (
                <Text style={[styles.errTxt, { color: colors.expense }]}>{errors[f.key]}</Text>
              ) : null}
            </View>
          ))}

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.accent }]}
            onPress={handleSignup}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[styles.submitTxt, { fontFamily: 'Poppins_600SemiBold' }]}>Create Account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={[styles.switchTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[styles.switchLink, { color: colors.primary, fontFamily: 'Poppins_600SemiBold' }]}>
                Sign In
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 32 },
  logo: { fontSize: 48, marginBottom: 6 },
  appName: { fontSize: 28 },
  form: { gap: 4 },
  title: { fontSize: 24, marginBottom: 18 },
  alertBox: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10 },
  alertTxt: { fontSize: 13 },
  label: { fontSize: 13, marginBottom: 8, marginTop: 12 },
  input: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
  },
  errTxt: { fontSize: 12, marginTop: 4, fontFamily: 'Poppins_400Regular' },
  submitBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitTxt: { color: '#fff', fontSize: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' },
  switchTxt: { fontSize: 14 },
  switchLink: { fontSize: 14 },
});
