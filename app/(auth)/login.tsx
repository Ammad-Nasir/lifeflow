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
import { Logo } from '../../components/Logo';

const validateEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function LoginScreen() {
  const { colors } = useTheme();
  const { login } = useContext(AuthContext);
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = 'Email is required.';
    else if (!validateEmail(email)) newErrors.email = 'Enter a valid email.';
    if (!password) newErrors.password = 'Password is required.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      shake();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);

    if (!result.success) {
      setErrors({ general: result.error || 'Login failed.' });
      shake();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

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
          <Logo size={52} showText textColor={colors.text} />
          <Text style={[styles.tagline, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            Your personal life tracker — 100% offline
          </Text>
          <View style={styles.featureRow}>
            {['🎯 Habits', '💳 Finance', '🔒 Private'].map((f) => (
              <View key={f} style={[styles.featureChip, { backgroundColor: colors.primary + '18', borderColor: colors.primary + '40' }]}>
                <Text style={[styles.featureChipTxt, { color: colors.primary, fontFamily: 'Poppins_500Medium' }]}>{f}</Text>
              </View>
            ))}
          </View>
        </View>

        <Animated.View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border, transform: [{ translateX: shakeAnim }] }]}>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>
            Welcome Back 👋
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            Sign in to continue
          </Text>

          {errors.general ? (
            <View style={[styles.alertBox, { backgroundColor: colors.expense + '22', borderColor: colors.expense }]}>
              <Text style={[styles.alertTxt, { color: colors.expense, fontFamily: 'Poppins_400Regular' }]}>
                {errors.general}
              </Text>
            </View>
          ) : null}

          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
            Email
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBg,
                color: colors.text,
                borderColor: errors.email ? colors.expense : colors.border,
                fontFamily: 'Poppins_400Regular',
              },
            ]}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(t) => { setEmail(t); setErrors((e) => ({ ...e, email: undefined, general: undefined })); }}
          />
          {errors.email ? <Text style={[styles.errTxt, { color: colors.expense }]}>{errors.email}</Text> : null}

          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: 'Poppins_500Medium' }]}>
            Password
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBg,
                color: colors.text,
                borderColor: errors.password ? colors.expense : colors.border,
                fontFamily: 'Poppins_400Regular',
              },
            ]}
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            value={password}
            onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: undefined, general: undefined })); }}
          />
          {errors.password ? <Text style={[styles.errTxt, { color: colors.expense }]}>{errors.password}</Text> : null}

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[styles.submitTxt, { fontFamily: 'Poppins_600SemiBold' }]}>Sign In</Text>
            )}
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={[styles.switchTxt, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
              <Text style={[styles.switchLink, { color: colors.primary, fontFamily: 'Poppins_600SemiBold' }]}>
                Sign Up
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
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  header: { alignItems: 'center', marginBottom: 28, gap: 10 },
  tagline: { fontSize: 13, textAlign: 'center' },
  featureRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  featureChip: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 5 },
  featureChipTxt: { fontSize: 12 },
  formCard: { borderRadius: 24, borderWidth: 1, padding: 24, gap: 4 },
  title: { fontSize: 22, marginBottom: 2 },
  subtitle: { fontSize: 13, marginBottom: 16 },
  alertBox: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 8 },
  alertTxt: { fontSize: 13 },
  label: { fontSize: 13, marginBottom: 8, marginTop: 10 },
  input: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  errTxt: { fontSize: 12, marginTop: 4, fontFamily: 'Poppins_400Regular' },
  submitBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  submitTxt: { color: '#fff', fontSize: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18, flexWrap: 'wrap' },
  switchTxt: { fontSize: 14 },
  switchLink: { fontSize: 14 },
});
