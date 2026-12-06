import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Switch, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';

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
    jobs: ['Delivery rider', 'E-hailing driver', 'Food seller', 'Freelancer', 'Other'],
    bills: 'Monthly must-pay bills (RM), optional',
    billsPlaceholder: 'e.g. 600',
    billsHelp: 'Safe Spend sets aside a little each day for these. You can add it later.',
    lock: '🔒 Turn on app lock with my PIN',
    create: 'Create account',
    have: 'Already have an account? ',
    login: 'Log in',
  },
  BM: {
    header: 'Buat akaun',
    title: 'Sediakan Safe Spend dalam 1 minit',
    name: 'Apa nama panggilan anda?',
    namePlaceholder: 'cth. Amir',
    phone: 'Nombor telefon',
    pin: 'Buat PIN 6 digit',
    show: 'Papar',
    hide: 'Sorok',
    work: 'Apa kerja anda?',
    jobs: ['Rider penghantaran', 'Pemandu e-hailing', 'Penjual makanan', 'Freelancer', 'Lain-lain'],
    bills: 'Bil wajib bulanan (RM), pilihan',
    billsPlaceholder: 'cth. 600',
    billsHelp: 'Safe Spend simpan sikit setiap hari untuk bil ini. Boleh tambah kemudian.',
    lock: '🔒 Hidupkan kunci app dengan PIN',
    create: 'Buat akaun',
    have: 'Sudah ada akaun? ',
    login: 'Log masuk',
  },
};

export default function SignUpScreen({ language, onBack, onLogin, onEnter }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [job, setJob] = useState(null);
  const [bills, setBills] = useState('');
  const [appLock, setAppLock] = useState(true);
  const t = content[language];
  const digitsOnly = (value) => value.replace(/[^0-9]/g, '');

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
        <Text style={styles.headerText}>{t.header}</Text>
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
      <View style={[styles.inputBox, styles.row]}>
        <Text style={styles.prefix}>+60</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={(value) => setPhone(digitsOnly(value))}
          placeholder="12 345 6789"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          maxLength={10}
        />
      </View>

      <Text style={styles.label}>{t.pin}</Text>
      <View style={[styles.inputBox, styles.row]}>
        <TextInput
          style={styles.input}
          value={pin}
          onChangeText={(value) => setPin(digitsOnly(value))}
          placeholder="••••••"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          secureTextEntry={!showPin}
          maxLength={6}
        />
        <Pressable onPress={() => setShowPin(!showPin)}>
          <Text style={styles.link}>{showPin ? t.hide : t.show}</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>{t.work}</Text>
      <View style={styles.chips}>
        {t.jobs.map((item, index) => (
          <Pressable
            key={item}
            onPress={() => setJob(index)}
            style={[styles.chip, job === index && styles.primaryFill]}
          >
            <Text style={[styles.chipText, job === index && styles.onPrimary]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>{t.bills}</Text>
      <TextInput
        style={[styles.inputBox, styles.input]}
        value={bills}
        onChangeText={(value) => setBills(digitsOnly(value))}
        placeholder={t.billsPlaceholder}
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
      />
      <Text style={styles.help}>{t.billsHelp}</Text>

      <View style={styles.lockRow}>
        <Text style={styles.lockText}>{t.lock}</Text>
        <Switch value={appLock} onValueChange={setAppLock} trackColor={{ true: colors.primary }} />
      </View>

      <Pressable style={styles.button} onPress={onEnter}>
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
  back: { width: 44, height: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  title: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  label: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, marginTop: 18, marginBottom: 8 },
  inputBox: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, paddingVertical: 14, fontSize: fontSizes.body, color: colors.text },
  prefix: { fontSize: fontSizes.body, color: colors.text, marginRight: 12 },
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
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.onPrimary },
  bottom: { textAlign: 'center', color: colors.text, marginTop: 16 },
});