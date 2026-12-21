import { useState } from 'react';
import { View, Pressable, ScrollView, Image, StyleSheet } from 'react-native';
import { Text, TextInput } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import { saveSettings } from '../logic/storage';
import { signUpWithPhone, authErrorType } from '../logic/firebase';
import { validatePhone, validatePin, validateBills } from '../logic/validation';
import { JOB_KEYS, jobName } from '../jobs';

const content = {
  EN: {
    header: 'Create account',
    title: 'Set up Safe Spend in 1 minute',
    name: 'What should we call you?',
    namePlaceholder: 'e.g. Amir',
    phone: 'Phone number',
    pin: 'Create a 6-digit PIN',
    show: 'Show',
    hide: 'Hide',
    work: 'What work do you do?',
    bills: 'Monthly must-pay bills (RM), optional',
    billsPlaceholder: 'e.g. 600',
    billsHelp: 'Safe Spend sets aside a little each day for these. You can add it later.',
    lock: '🔒 Turn on app lock with my PIN',
    create: 'Create account',
    have: 'Already have an account? ',
    login: 'Log in',
    phoneError: 'Enter a phone number with 9 or 10 digits.',
    pinError: 'Your PIN must be exactly 6 numbers.',
    billsError: 'Enter an amount like 600 or 600.50 (up to RM 100,000), or leave it empty.',
    fixErrors: 'Please fix the items marked in red.',
    saveFailed: 'Could not create your account. Please try again.',
    exists: 'This phone number already has an account. Please log in.',
    tooMany: 'Too many tries. Please wait a moment and try again.',
    offline: 'No internet connection. Please try again.',
  },
  BM: {
    header: 'Buat akaun',
    title: 'Sediakan Safe Spend dalam 1 minit',
    name: 'Apa nama panggilan anda?',
    namePlaceholder: 'cth. Amir',
    phone: 'Nombor telefon',
    pin: 'Buat PIN 6 digit',
    show: 'Papar',
    hide: 'Sembunyi',
    work: 'Apa kerja anda?',
    bills: 'Bil wajib bulanan (RM), pilihan',
    billsPlaceholder: 'cth. 600',
    billsHelp: 'Safe Spend simpan sedikit setiap hari untuk bil ini. Boleh tambah kemudian.',
    lock: '🔒 Hidupkan kunci aplikasi dengan PIN',
    create: 'Buat akaun',
    have: 'Sudah ada akaun? ',
    login: 'Log masuk',
    phoneError: 'Masukkan nombor telefon 9 atau 10 digit.',
    pinError: 'PIN mesti tepat 6 nombor.',
    billsError: 'Masukkan jumlah seperti 600 atau 600.50 (sehingga RM 100,000), atau biarkan kosong.',
    fixErrors: 'Sila betulkan ruangan bertanda merah.',
    saveFailed: 'Tidak dapat buat akaun. Sila cuba lagi.',
    exists: 'Nombor telefon ini sudah ada akaun. Sila log masuk.',
    tooMany: 'Terlalu banyak cubaan. Sila tunggu sebentar dan cuba lagi.',
    offline: 'Tiada sambungan internet. Sila cuba lagi.',
  },
};

export default function SignUpScreen({ language, onBack, onLogin, onEnter }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [job, setJob] = useState(''); // a key from jobs.js, '' = not picked
  const [bills, setBills] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const t = content[language];
  const digitsOnly = (value) => value.replace(/[^0-9]/g, '');

  const createAccount = async () => {
    if (saving) return;

    // Check phone, PIN and bills first (bills may be left empty)
    const found = {};
    const billsText = bills.trim();
    if (!validatePhone(phone)) found.phone = t.phoneError;
    if (!validatePin(pin)) found.pin = t.pinError;
    if (billsText !== '' && !validateBills(billsText)) found.bills = t.billsError;
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setSaving(true);
    try {
      // A new account for this phone number; the PIN is its password
      await signUpWithPhone(phone, pin);
      // Name, phone and work are kept with this user's settings so Home and Profile can show them
      await saveSettings({
        name: name.trim(),
        phone,
        job, // saved as a key, shown in the language on screen
        monthlyBills: billsText === '' ? 0 : Number(billsText),
        language: language.toLowerCase(),
      });
    } catch (e) {
      const type = authErrorType(e);
      if (type !== 'exists') console.log('createAccount error:', e);
      setErrors({ form: t[type] || t.saveFailed });
      setSaving(false);
      return;
    }
    await onEnter();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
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

      <Text style={styles.label}>{t.name}</Text>
      <TextInput
        style={[styles.inputBox, styles.input]}
        value={name}
        onChangeText={setName}
        placeholder={t.namePlaceholder}
        placeholderTextColor={colors.textMuted}
      />

      <Text style={styles.label}>{t.phone}</Text>
      <View style={[styles.inputBox, styles.row, errors.phone && styles.inputError]}>
        <Text style={styles.prefix}>+60</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={(value) => {
            setPhone(digitsOnly(value));
            setErrors({ ...errors, phone: undefined });
          }}
          placeholder="12 345 6789"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          maxLength={10}
        />
      </View>
      {errors.phone && <Text style={styles.error}>{errors.phone}</Text>}

      <Text style={styles.label}>{t.pin}</Text>
      <View style={[styles.inputBox, styles.row, errors.pin && styles.inputError]}>
        <TextInput
          style={styles.input}
          value={pin}
          onChangeText={(value) => {
            setPin(digitsOnly(value));
            setErrors({ ...errors, pin: undefined });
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
      {errors.pin && <Text style={styles.error}>{errors.pin}</Text>}

      <Text style={styles.label}>{t.work}</Text>
      <View style={styles.chips}>
        {JOB_KEYS.map((key) => (
          <Pressable
            key={key}
            onPress={() => setJob(key)}
            style={[styles.chip, job === key && styles.primaryFill]}
          >
            <Text style={[styles.chipText, job === key && styles.onPrimary]}>
              {jobName(key, language)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>{t.bills}</Text>
      <TextInput
        style={[styles.inputBox, styles.input, errors.bills && styles.inputError]}
        value={bills}
        onChangeText={(value) => {
          // Numbers and a decimal point, the same as Profile
          setBills(value.replace(/[^0-9.]/g, ''));
          setErrors({ ...errors, bills: undefined });
        }}
        placeholder={t.billsPlaceholder}
        placeholderTextColor={colors.textMuted}
        keyboardType="decimal-pad"
      />
      {errors.bills && <Text style={styles.error}>{errors.bills}</Text>}
      <Text style={styles.help}>{t.billsHelp}</Text>

      {/* Hidden for now – Future Work: app lock with PIN (needs an appLock state and Switch)
      <View style={styles.lockRow}>
        <Text style={styles.lockText}>{t.lock}</Text>
        <Switch value={appLock} onValueChange={setAppLock} trackColor={{ true: colors.primary }} />
      </View>
      */}

      {(errors.phone || errors.pin || errors.bills) && (
        <Text style={[styles.error, styles.formError]}>{t.fixErrors}</Text>
      )}
      {errors.form && <Text style={[styles.error, styles.formError]}>{errors.form}</Text>}
      <Pressable
        style={[styles.button, saving && styles.disabled]}
        onPress={createAccount}
        disabled={saving}
      >
        <Text style={styles.buttonText}>{t.create}</Text>
      </Pressable>
      <Text style={styles.bottom}>
        {t.have}
        <Text style={styles.link} onPress={onLogin}>{t.login}</Text>
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerCenter: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerLogo: { width: 32, height: 32 },
  headerText: { flexShrink: 1, textAlign: 'center', fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  title: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  label: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, marginTop: 18, marginBottom: 8 },
  inputBox: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, paddingVertical: 14, fontSize: fontSizes.body, color: colors.text },
  prefix: { fontSize: fontSizes.body, color: colors.text, marginRight: 12 },
  showButton: { paddingVertical: 12, paddingLeft: 12 },
  link: { color: colors.primary, fontWeight: '700', textDecorationLine: 'underline' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 14 },
  chipText: { fontSize: fontSizes.small, color: colors.text },
  primaryFill: { backgroundColor: colors.primary, borderColor: colors.primary },
  onPrimary: { color: colors.onPrimary },
  help: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 6 },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 10, padding: 14, marginTop: 18 },
  lockText: { flex: 1, fontSize: fontSizes.body, color: colors.text },
  button: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 15, alignItems: 'center', marginTop: 20 },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.onPrimary, textAlign: 'center' },
  bottom: { textAlign: 'center', color: colors.text, marginTop: 16 },
  inputError: { borderColor: colors.danger },
  error: { fontSize: fontSizes.small, color: colors.danger, marginTop: 6 },
  formError: { textAlign: 'center', marginTop: 16 },
  disabled: { opacity: 0.4 },
});