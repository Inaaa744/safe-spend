// LoginScreen.js — log in with phone number and 6-digit PIN
import { useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, TextInput } from '../components/ScaledText';
import Screen from '../components/Screen';
import { features } from '../features';
import ScreenHeader from '../components/ScreenHeader';
import Button from '../components/Button';
import FieldError from '../components/FieldError';
import { colors, fontSizes, spacing, touch, type, input } from '../theme';
import { logInWithPhone, authErrorType } from '../logic/firebase';
import { validatePhone, validatePin } from '../logic/validation';

const content = {
  EN: {
    header: 'Log In',
    title: 'Welcome back',
    subtitle: 'Log in with your phone number and 6-digit PIN.',
    phone: 'Phone number',
    phoneHelp: 'Enter the phone number you signed up with',
    pin: '6-digit PIN',
    pinHelp: 'Enter your 6-digit PIN',
    show: 'Show',
    hide: 'Hide',
    showPin: 'Show PIN',
    hidePin: 'Hide PIN',
    forgot: 'Forgot PIN?',
    login: 'Log in',
    or: 'or',
    forgotTitle: 'Forgot your PIN?',
    forgotMsg: 'To reset your PIN, please contact support.',
    fingerprint: 'Use fingerprint',
    secure: 'Log in with your phone number and PIN to see your records',
    newUser: 'New to Safe Spend?',
    create: 'Create an account',
    phoneError: 'Enter a phone number with 9 or 10 digits.',
    pinError: 'Enter your 6-digit PIN.',
    wrong: 'Phone number or PIN is incorrect.',
    tooMany: 'Too many tries. Please wait a moment and try again.',
    offline: 'No internet connection. Please try again.',
    other: 'Could not log in. Please try again.',
  },
  BM: {
    header: 'Log Masuk',
    title: 'Selamat kembali',
    subtitle: 'Log masuk dengan nombor telefon dan PIN 6 digit.',
    phone: 'Nombor telefon',
    phoneHelp: 'Masukkan nombor telefon yang anda daftar',
    pin: 'PIN 6 digit',
    pinHelp: 'Masukkan PIN 6 digit anda',
    show: 'Papar',
    hide: 'Sembunyi',
    showPin: 'Papar PIN',
    hidePin: 'Sembunyi PIN',
    forgot: 'Lupa PIN?',
    forgotTitle: 'Lupa PIN anda?',
    forgotMsg: 'Untuk menetapkan semula PIN anda, sila hubungi sokongan.',
    login: 'Log masuk',
    or: 'atau',
    fingerprint: 'Guna cap jari',
    secure: 'Log masuk dengan nombor telefon dan PIN anda untuk melihat rekod anda',
    newUser: 'Baru di Safe Spend?',
    create: 'Buat akaun',
    phoneError: 'Masukkan nombor telefon 9 atau 10 digit.',
    pinError: 'Masukkan PIN 6 digit anda.',
    wrong: 'Nombor telefon atau PIN salah.',
    tooMany: 'Terlalu banyak cubaan. Sila tunggu sebentar dan cuba lagi.',
    offline: 'Tiada sambungan internet. Sila cuba lagi.',
    other: 'Tidak dapat log masuk. Sila cuba lagi.',
  },
};

export default function LoginScreen({ language, onBack, onSignUp, onEnter }) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const t = content[language];

  const logIn = async () => {
    if (checking) return;
    if (!validatePhone(phone)) return setError(t.phoneError);
    if (!validatePin(pin)) return setError(t.pinError);

    setChecking(true);
    try {
      // Firebase checks the phone number and PIN together
      await logInWithPhone(phone, pin);
    } catch (e) {
      const type = authErrorType(e);
      if (type === 'wrong') {
        // An invalid credential is not a crash: just the wrong number or PIN
        setPin('');
      } else {
        console.log('logIn error:', e);
      }
      setError(t[type] || t.other);
      setChecking(false);
      return;
    }
    await onEnter();
  };

  return (
    <Screen>
      <ScreenHeader language={language} title={t.header} onBack={onBack} logo />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.title} accessibilityRole="header">
          {t.title}
        </Text>
        <Text style={styles.subtitle}>{t.subtitle}</Text>

        <Text style={styles.label}>{t.phone}</Text>
        <View style={input.box}>
          <Text style={styles.prefix}>+60</Text>
          <TextInput
            style={input.text}
            value={phone}
            onChangeText={(value) => {
              setPhone(value.replace(/[^0-9]/g, ''));
              setError('');
            }}
            placeholder="12 345 6789"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            maxLength={10}
            accessibilityLabel={t.phone}
            accessibilityHint={t.phoneHelp}
          />
        </View>
        <Text style={styles.help}>{t.phoneHelp}</Text>

        <Text style={styles.label}>{t.pin}</Text>
        <View style={input.box}>
          <TextInput
            style={input.text}
            value={pin}
            onChangeText={(value) => {
              setPin(value.replace(/[^0-9]/g, ''));
              setError('');
            }}
            placeholder="••••••"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            secureTextEntry={!showPin}
            maxLength={6}
            accessibilityLabel={t.pin}
            accessibilityHint={t.pinHelp}
          />
          <Pressable
            onPress={() => setShowPin(!showPin)}
            style={styles.showButton}
            accessibilityRole="button"
            accessibilityLabel={showPin ? t.hidePin : t.showPin}
          >
            <Ionicons
              name={showPin ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.primary}
            />
            <Text style={type.link}>{showPin ? t.hide : t.show}</Text>
          </Pressable>
        </View>
        <Pressable
          style={styles.forgot}
          onPress={() => Alert.alert(t.forgotTitle, t.forgotMsg)}
          accessibilityRole="button"
        >
          <Text style={styles.link}>{t.forgot}</Text>
        </Pressable>

        <FieldError message={error} center style={styles.error} />
        <Button title={t.login} onPress={logIn} disabled={checking} style={styles.button} />
        {features.fingerprintLogin && (
          <>
            <Text style={styles.or}>{t.or}</Text>
            <Button title={t.fingerprint} variant="outline" />
          </>
        )}
        <View style={styles.secureRow}>
          <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
          <Text style={styles.secure}>{t.secure}</Text>
        </View>

        <View style={styles.spacer} />
        <View style={styles.bottom}>
          <Text style={type.body}>{t.newUser}</Text>
          <Pressable onPress={onSignUp} style={styles.bottomLink} accessibilityRole="link">
            <Text style={styles.link}>{t.create}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  title: { ...type.screenTitle, fontSize: fontSizes.xxl },
  subtitle: { ...type.body, color: colors.textMuted, marginTop: spacing.xs + 2 },
  label: { ...type.body, fontWeight: '600', marginTop: spacing.xl, marginBottom: spacing.sm },
  prefix: { ...type.body, marginRight: spacing.md },
  showButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: touch.min,
    paddingLeft: spacing.md,
  },
  help: { ...type.muted, marginTop: spacing.xs + 2 },
  forgot: { alignSelf: 'flex-end', minHeight: touch.min, justifyContent: 'center' },
  link: { ...type.link, fontSize: fontSizes.md, textDecorationLine: 'underline' },
  error: { marginBottom: spacing.sm },
  button: { marginTop: spacing.sm },
  or: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.md },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.lg,
  },
  secure: { ...type.muted, flexShrink: 1, textAlign: 'center' },
  spacer: { flex: 1, minHeight: spacing.xxl },
  bottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.xs + 2,
  },
  bottomLink: { minHeight: touch.min, justifyContent: 'center' },
});
