// SignUpScreen.js — create an account: name, phone, PIN, work and monthly bills
import { useState } from 'react';
import { View, Pressable, ScrollView, Switch, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, TextInput } from '../components/ScaledText';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Button from '../components/Button';
import Chip from '../components/Chip';
import { features } from '../features';
import FieldError from '../components/FieldError';
import { colors, fontSizes, spacing, touch, type, input } from '../theme';
import { saveSettings } from '../logic/storage';
import { signUpWithPhone, authErrorType } from '../logic/firebase';
import { validatePhone, validatePin, validateBills } from '../logic/validation';
import { JOB_KEYS, jobName } from '../constants/jobs';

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
    showPin: 'Show PIN',
    hidePin: 'Hide PIN',
    work: 'What work do you do?',
    jobNote: 'What is your work?',
    jobNotePlaceholder: 'Tailor',
    bills: 'Monthly must-pay bills (RM), optional',
    billsPlaceholder: 'e.g. 600',
    billsHelp: 'Safe Spend sets aside a little each day for these. You can add it later.',
    lock: 'Turn on app lock with my PIN',
    create: 'Create account',
    have: 'Already have an account?',
    login: 'Log in',
    phoneError: 'Enter a phone number with 9 or 10 digits.',
    pinError: 'Your PIN must be exactly 6 numbers.',
    jobNoteError: 'Please type your work.',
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
    showPin: 'Papar PIN',
    hidePin: 'Sembunyi PIN',
    work: 'Apa kerja anda?',
    jobNote: 'Apakah kerja anda?',
    jobNotePlaceholder: 'Tukang jahit',
    bills: 'Bil wajib bulanan (RM), pilihan',
    billsPlaceholder: 'cth. 600',
    billsHelp: 'Safe Spend simpan sedikit setiap hari untuk bil ini. Boleh tambah kemudian.',
    lock: 'Hidupkan kunci aplikasi dengan PIN',
    create: 'Buat akaun',
    have: 'Sudah ada akaun?',
    login: 'Log masuk',
    phoneError: 'Masukkan nombor telefon 9 atau 10 digit.',
    pinError: 'PIN mesti tepat 6 nombor.',
    jobNoteError: 'Sila taip kerja anda.',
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
  const [jobNote, setJobNote] = useState(''); // what the user typed for "Other"
  const [bills, setBills] = useState('');
  const [appLock, setAppLock] = useState(false); // only used when features.appLock is on
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const t = content[language];
  const digitsOnly = (value) => value.replace(/[^0-9]/g, '');

  const createAccount = async () => {
    if (saving) return;

    // Check phone, PIN, the "Other" work and bills first (bills may be left empty)
    const found = {};
    const billsText = bills.trim();
    const jobNoteText = jobNote.trim();
    if (!validatePhone(phone)) found.phone = t.phoneError;
    if (!validatePin(pin)) found.pin = t.pinError;
    if (job === 'other' && jobNoteText === '') found.jobNote = t.jobNoteError;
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
        // "Other": what the user typed, shown instead of "Other"
        ...(job === 'other' ? { jobNote: jobNoteText } : {}),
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

        <Text style={styles.label}>{t.name}</Text>
        <View style={input.box}>
          <TextInput
            style={input.text}
            value={name}
            onChangeText={setName}
            placeholder={t.namePlaceholder}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t.name}
          />
        </View>

        <Text style={styles.label}>{t.phone}</Text>
        <View style={[input.box, errors.phone && input.error]}>
          <Text style={styles.prefix}>+60</Text>
          <TextInput
            style={input.text}
            value={phone}
            onChangeText={(value) => {
              setPhone(digitsOnly(value));
              setErrors({ ...errors, phone: undefined });
            }}
            placeholder="12 345 6789"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            maxLength={10}
            accessibilityLabel={t.phone}
          />
        </View>
        <FieldError message={errors.phone} />

        <Text style={styles.label}>{t.pin}</Text>
        <View style={[input.box, errors.pin && input.error]}>
          <TextInput
            style={input.text}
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
            accessibilityLabel={t.pin}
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
        <FieldError message={errors.pin} />

        <Text style={styles.label}>{t.work}</Text>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {JOB_KEYS.map((key) => (
            <Chip
              key={key}
              label={jobName(key, language)}
              selected={job === key}
              onPress={() => {
                setJob(key);
                setErrors({ ...errors, jobNote: undefined });
              }}
            />
          ))}
        </View>
        {job === 'other' && (
          <>
            <Text style={styles.label}>{t.jobNote}</Text>
            <View style={[input.box, errors.jobNote && input.error]}>
              <TextInput
                style={input.text}
                value={jobNote}
                onChangeText={(value) => {
                  setJobNote(value);
                  setErrors({ ...errors, jobNote: undefined });
                }}
                placeholder={t.jobNotePlaceholder}
                placeholderTextColor={colors.textMuted}
                maxLength={30}
                accessibilityLabel={t.jobNote}
              />
            </View>
            <FieldError message={errors.jobNote} />
          </>
        )}

        <Text style={styles.label}>{t.bills}</Text>
        <View style={[input.box, errors.bills && input.error]}>
          <TextInput
            style={input.text}
            value={bills}
            onChangeText={(value) => {
              // Numbers and a decimal point, the same as Profile
              setBills(value.replace(/[^0-9.]/g, ''));
              setErrors({ ...errors, bills: undefined });
            }}
            placeholder={t.billsPlaceholder}
            placeholderTextColor={colors.textMuted}
            keyboardType="decimal-pad"
            accessibilityLabel={t.bills}
            accessibilityHint={t.billsHelp}
          />
        </View>
        <FieldError message={errors.bills} />
        <Text style={styles.help}>{t.billsHelp}</Text>

        {features.appLock && (
          <View style={styles.lockRow}>
            <Ionicons name="lock-closed" size={18} color={colors.primary} />
            <Text style={styles.lockText}>{t.lock}</Text>
            <Switch value={appLock} onValueChange={setAppLock} trackColor={{ true: colors.primary }} />
          </View>
        )}

        {(errors.phone || errors.pin || errors.jobNote || errors.bills) && (
          <FieldError message={t.fixErrors} center style={styles.formError} />
        )}
        <FieldError message={errors.form} center style={styles.formError} />
        <Button title={t.create} onPress={createAccount} disabled={saving} style={styles.button} />
        <View style={styles.bottom}>
          <Text style={type.body}>{t.have}</Text>
          <Pressable onPress={onLogin} style={styles.bottomLink} accessibilityRole="link">
            <Text style={styles.link}>{t.login}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.xxl, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  title: { ...type.screenTitle },
  label: { ...type.body, fontWeight: '600', marginTop: spacing.xl, marginBottom: spacing.sm },
  prefix: { ...type.body, marginRight: spacing.md },
  showButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: touch.min,
    paddingLeft: spacing.md,
  },
  link: { ...type.link, fontSize: fontSizes.md, textDecorationLine: 'underline' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  help: { ...type.muted, marginTop: spacing.xs + 2 },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl },
  lockText: { ...type.body, flex: 1 },
  formError: { marginTop: spacing.lg },
  button: { marginTop: spacing.xl },
  bottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.xs + 2,
    marginTop: spacing.md,
  },
  bottomLink: { minHeight: touch.min, justifyContent: 'center' },
});
