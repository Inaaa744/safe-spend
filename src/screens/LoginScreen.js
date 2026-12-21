import { useState } from 'react';
import { View, Pressable, ScrollView, Image, StyleSheet, Alert } from 'react-native';
import { Text, TextInput } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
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
    forgot: 'Forgot PIN?',
    login: 'Log in',
    or: 'or',
    forgotTitle: 'Forgot your PIN?',
    forgotMsg: 'To reset your PIN, please contact support.',
    fingerprint: 'Use fingerprint',
    secure: 'Log in with your phone number and PIN to see your records',
    newUser: 'New to Safe Spend? ',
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
    forgot: 'Lupa PIN?',
    forgotTitle: 'Lupa PIN anda?',
    forgotMsg: 'Untuk menetapkan semula PIN anda, sila hubungi sokongan.',
    login: 'Log masuk',
    or: 'atau',
    fingerprint: 'Guna cap jari',
    secure: 'Log masuk dengan nombor telefon dan PIN anda untuk melihat rekod anda',
    newUser: 'Baru di Safe Spend? ',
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
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Image source={require('../../assets/logo.png')} style={styles.headerLogo} accessible={false} />
          <Text style={styles.headerText}>{t.header}</Text>
        </View>
        <View style={styles.back} />
      </View>

      <Text style={styles.title}>{t.title}</Text>
      <Text style={styles.muted}>{t.subtitle}</Text>

      <Text style={styles.label}>{t.phone}</Text>
      <View style={styles.inputBox}>
        <Text style={styles.prefix}>+60</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={(value) => {
            setPhone(value.replace(/[^0-9]/g, ''));
            setError('');
          }}
          placeholder="12 345 6789"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          maxLength={10}
        />
      </View>
      <Text style={styles.help}>{t.phoneHelp}</Text>

      <Text style={styles.label}>{t.pin}</Text>
      <View style={styles.inputBox}>
        <TextInput
          style={styles.input}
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
        />
        <Pressable onPress={() => setShowPin(!showPin)} style={styles.showButton}>
          <Text style={styles.link}>{showPin ? t.hide : t.show}</Text>
        </Pressable>
      </View>
      <Pressable style={styles.forgot} onPress={() => Alert.alert(t.forgotTitle, t.forgotMsg)}>
        <Text style={styles.link}>{t.forgot}</Text>
      </Pressable>

      {error !== '' && <Text style={styles.error}>{error}</Text>}
      <Pressable
        style={[styles.button, styles.primaryButton, checking && styles.disabled]}
        onPress={logIn}
        disabled={checking}
      >
        <Text style={[styles.buttonText, styles.onPrimary]}>{t.login}</Text>
      </Pressable>
      {/* Hidden for now – Future Work: fingerprint login
      <Text style={styles.or}>{t.or}</Text>
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>{t.fingerprint}</Text>
      </Pressable>
      */}
      <Text style={styles.secure}>🔒 {t.secure}</Text>

      <View style={styles.spacer} />
      <Text style={styles.bottom}>
        {t.newUser}
        <Text style={styles.link} onPress={onSignUp}>{t.create}</Text>
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerCenter: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerLogo: { width: 32, height: 32 },
  headerText: { flexShrink: 1, textAlign: 'center', fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  muted: { fontSize: fontSizes.body, color: colors.textMuted, marginTop: 6 },
  label: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, marginTop: 20, marginBottom: 8 },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14 },
  prefix: { fontSize: fontSizes.body, color: colors.text, marginRight: 12 },
  input: { flex: 1, paddingVertical: 15, fontSize: fontSizes.body, color: colors.text },
  showButton: { paddingVertical: 12, paddingLeft: 12 },
  help: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 6 },
  forgot: { alignSelf: 'flex-end', paddingVertical: 12 },
  link: { color: colors.primary, fontWeight: '700', textDecorationLine: 'underline' },
  button: { borderWidth: 1, borderColor: colors.primary, borderRadius: 10, paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  primaryButton: { backgroundColor: colors.primary },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, textAlign: 'center' },
  onPrimary: { color: colors.onPrimary },
  or: { textAlign: 'center', color: colors.textMuted, marginTop: 12 },
  secure: { fontSize: fontSizes.small, color: colors.textMuted, textAlign: 'center', marginTop: 16 },
  spacer: { flex: 1, minHeight: 24 },
  bottom: { textAlign: 'center', color: colors.text },
  error: { fontSize: fontSizes.small, color: colors.danger, textAlign: 'center', marginBottom: 8 },
  disabled: { opacity: 0.4 },
});