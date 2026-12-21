// ProfileScreen.js — name, work, monthly bills, income sources, settings and log out
import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, Platform, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, TextInput } from '../components/ScaledText';
import Screen from '../components/Screen';
import Button from '../components/Button';
import Chip from '../components/Chip';
import FieldError from '../components/FieldError';
import BottomTabs from '../components/BottomTabs';
import LoadError from '../components/LoadError';
import { features } from '../features';
import {
  colors,
  fontSizes,
  fontWeights,
  radius,
  spacing,
  touch,
  type,
  card,
  input,
} from '../theme';
import { loadSettings, saveSettings, getTransactions } from '../logic/storage';
import { formatRM } from '../logic/calculations';
import { validateBills } from '../logic/validation';
import { JOB_KEYS, jobKey, jobName, jobLabel } from '../constants/jobs';
import { entryLabel } from '../constants/categories';

const content = {
  EN: {
    title: 'Profile',
    edit: 'Edit',
    change: 'Change',
    myWork: 'MY WORK',
    platforms: 'Income from',
    billsTitle: 'MONTHLY MUST-PAY BILLS',
    billsNote: 'Safe Spend sets aside a little each day for these.',
    settings: 'Settings',
    pin: 'Change PIN',
    help: 'Help: how Safe Spend works',
    logout: 'Log out',
    logoutTitle: 'Log out of Safe Spend?',
    soon: 'Coming in a future version.',
    helpText:
      'Record what you earn and spend. Safe Spend sets aside money for your bills, then shows how much you can safely spend today.',
    noIncome: 'No income recorded yet',
    perDay: 'a day',
    save: 'Save',
    cancel: 'Cancel',
    billsError: 'Enter an amount like 600 or 600.50 (0 if you have none).',
    saveFailed: 'Could not save. Please try again.',
    editName: 'Edit your name',
    namePlaceholder: 'e.g. Amir',
    nameError: 'Enter your name.',
    changeWork: 'Change your work',
    editBills: 'Edit your monthly bills',
    jobError: 'Pick the work you do.',
    jobNote: 'What is your work?',
    jobNotePlaceholder: 'Tailor',
    jobNoteError: 'Please type your work.',
  },
  BM: {
    title: 'Profil',
    edit: 'Ubah',
    change: 'Tukar',
    myWork: 'KERJA SAYA',
    platforms: 'Pendapatan dari',
    billsTitle: 'BIL WAJIB BULANAN',
    billsNote: 'Safe Spend simpan sedikit setiap hari untuk bil ini.',
    settings: 'Tetapan',
    pin: 'Tukar PIN',
    help: 'Bantuan: cara Safe Spend berfungsi',
    logout: 'Log keluar',
    logoutTitle: 'Log keluar dari Safe Spend?',
    soon: 'Tersedia dalam versi seterusnya.',
    helpText:
      'Rekod pendapatan dan belanja anda. Safe Spend asingkan wang untuk bil anda, kemudian tunjuk berapa yang selamat dibelanjakan hari ini.',
    noIncome: 'Belum ada pendapatan direkod',
    perDay: 'sehari',
    save: 'Simpan',
    cancel: 'Batal',
    billsError: 'Masukkan jumlah seperti 600 atau 600.50 (0 jika tiada).',
    saveFailed: 'Tidak dapat disimpan. Sila cuba lagi.',
    editName: 'Ubah nama anda',
    namePlaceholder: 'cth. Amir',
    nameError: 'Masukkan nama anda.',
    changeWork: 'Tukar kerja anda',
    editBills: 'Ubah bil bulanan anda',
    jobError: 'Pilih kerja yang anda buat.',
    jobNote: 'Apakah kerja anda?',
    jobNotePlaceholder: 'Tukang jahit',
    jobNoteError: 'Sila taip kerja anda.',
  },
};

export default function ProfileScreen({ language, onTab, onSettings, onLogout }) {
  const t = content[language];
  const [settings, setSettings] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [editingBills, setEditingBills] = useState(false);
  const [billsText, setBillsText] = useState('');
  const [billsError, setBillsError] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameText, setNameText] = useState('');
  const [nameError, setNameError] = useState('');
  const [editingJob, setEditingJob] = useState(false);
  const [jobChoice, setJobChoice] = useState(''); // a key from jobs.js, '' = none
  const [jobNoteText, setJobNoteText] = useState(''); // what the user typed for "Other"
  const [jobError, setJobError] = useState('');
  const [failed, setFailed] = useState(false); // true when the data could not be loaded

  const load = () =>
    Promise.all([loadSettings(), getTransactions()])
      .then(([saved, list]) => {
        setSettings(saved);
        // "Income from": every different place the user has recorded income from.
        // Entries come back with the source's key, so EN and BM entries of the
        // same source count once; the label is picked when it is shown.
        // "Other" entries count once per note the user typed (newest spelling).
        const seen = new Set();
        const sources = [];
        list
          .filter((entry) => entry.type === 'income')
          .forEach((entry) => {
            const note = entry.category === 'other' && entry.note ? entry.note : '';
            const id = note ? 'note:' + note.toLowerCase() : entry.category;
            if (seen.has(id)) return;
            seen.add(id);
            sources.push({ id, category: entry.category, note });
          });
        setPlatforms(sources);
        setFailed(false);
      })
      .catch((error) => {
        console.log('Profile load error:', error);
        setFailed(true);
      });

  // Runs every time Profile is opened
  useEffect(() => {
    load();
  }, []);

  const name = settings?.name || '';
  const phone = settings?.phone ? '+60 ' + settings.phone : '';
  const bills = settings ? settings.monthlyBills : 0;

  // Saves the changes, then shows them.
  // Returns false (and shows the error) if saving failed.
  const save = async (changes, setError) => {
    try {
      await saveSettings(changes);
      setSettings((current) => ({ ...current, ...changes }));
      return true;
    } catch {
      setError(t.saveFailed);
      return false;
    }
  };

  const startEditName = () => {
    setNameText(name);
    setNameError('');
    setEditingName(true);
  };

  const saveName = async () => {
    const text = nameText.trim();
    if (text === '') {
      setNameError(t.nameError);
      return;
    }
    if (await save({ name: text }, setNameError)) setEditingName(false);
  };

  const startEditJob = () => {
    setJobChoice(jobKey(settings.job));
    setJobNoteText(settings.jobNote || '');
    setJobError('');
    setEditingJob(true);
  };

  const saveJob = async () => {
    if (jobChoice === '') {
      setJobError(t.jobError);
      return;
    }
    const note = jobNoteText.trim();
    if (jobChoice === 'other' && note === '') {
      setJobError(t.jobNoteError);
      return;
    }
    // Saved as a key, the same way Sign Up saves it. jobNote is only kept
    // for "Other"; picking a listed job clears it.
    const changes = { job: jobChoice, jobNote: jobChoice === 'other' ? note : '' };
    if (await save(changes, setJobError)) setEditingJob(false);
  };

  const startEditBills = () => {
    setBillsText(String(bills));
    setBillsError('');
    setEditingBills(true);
  };

  const saveBills = async () => {
    const text = billsText.trim();
    // 0 is allowed (no bills); otherwise a normal money amount
    if (!validateBills(text)) {
      setBillsError(t.billsError);
      return;
    }
    if (await save({ monthlyBills: Number(text) }, setBillsError)) setEditingBills(false);
  };

  // Cancel / Save under an open editor
  const editButtons = (onCancel, onSave) => (
    <View style={styles.editRow}>
      <Button compact variant="outline" title={t.cancel} onPress={onCancel} />
      <Button compact icon="checkmark" title={t.save} onPress={onSave} />
    </View>
  );

  // Small "Edit" / "Change" text button in a card's top corner
  const cardAction = (label, onPress, accessibilityLabel) => (
    <Pressable
      onPress={onPress}
      style={styles.cardAction}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name="create-outline" size={16} color={colors.primary} />
      <Text style={type.link}>{label}</Text>
    </Pressable>
  );

  const confirmLogout = () =>
    Alert.alert(
      t.logoutTitle,
      undefined,
      [
        { text: t.cancel, style: 'cancel' },
        { text: t.logout, style: 'destructive', onPress: onLogout },
      ],
      { cancelable: true }
    );

  const menu = [
    [t.settings, 'settings-outline', onSettings],
    ...(features.changePin
      ? [[t.pin, 'key-outline', () => Alert.alert(t.pin, t.soon, undefined, { cancelable: true })]]
      : []),
    [t.help, 'help-circle-outline', () => Alert.alert('Safe Spend', t.helpText, undefined, { cancelable: true })],
  ];

  // One row of the menu at the bottom; danger rows are red with no arrow
  const menuRow = (label, icon, onPress, danger = false) => (
    <Pressable
      key={label}
      onPress={onPress}
      android_ripple={{ color: danger ? colors.dangerSoft : colors.primarySoft }}
      style={({ pressed }) => [
        styles.menu,
        danger && styles.lastRow,
        pressed && Platform.OS !== 'android' && (danger ? styles.menuPressedDanger : styles.menuPressed),
      ]}
      accessibilityRole="button"
    >
      <View style={[styles.menuIcon, danger && styles.menuIconDanger]}>
        <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.primary} />
      </View>
      <Text style={[styles.menuText, danger && styles.menuTextDanger]}>{label}</Text>
      {!danger && <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
    </Pressable>
  );

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={type.screenTitle} accessibilityRole="header">
          {t.title}
        </Text>

        {failed ? (
          <LoadError language={language} onRetry={load} />
        ) : (
          <>
            <View style={styles.userRow}>
              <View style={styles.avatar} accessible={false}>
                {name ? (
                  <Text style={styles.avatarText}>{name[0].toUpperCase()}</Text>
                ) : (
                  <Ionicons name="person" size={26} color={colors.onPrimary} />
                )}
              </View>
              <View style={styles.userText}>
                {editingName ? (
                  <View style={input.box}>
                    <TextInput
                      style={[input.text, styles.nameInput]}
                      value={nameText}
                      onChangeText={(value) => {
                        setNameText(value);
                        setNameError('');
                      }}
                      placeholder={t.namePlaceholder}
                      placeholderTextColor={colors.textMuted}
                      accessibilityLabel={t.editName}
                      maxLength={40}
                      autoFocus
                    />
                  </View>
                ) : (
                  <Text style={styles.name}>{name || '—'}</Text>
                )}
                {phone !== '' && <Text style={type.muted}>{phone}</Text>}
              </View>
              {!editingName && settings && (
                <Button
                  compact
                  variant="outline"
                  icon="create-outline"
                  title={t.edit}
                  onPress={startEditName}
                  accessibilityLabel={t.editName}
                />
              )}
            </View>
            {editingName && (
              <>
                <FieldError message={nameError} />
                {editButtons(() => setEditingName(false), saveName)}
              </>
            )}

            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={[type.caps, styles.caps]}>{t.myWork}</Text>
                {!editingJob && settings && cardAction(t.change, startEditJob, t.changeWork)}
              </View>
              {editingJob ? (
                <>
                  <View style={styles.chips} accessibilityRole="radiogroup">
                    {JOB_KEYS.map((key) => (
                      <Chip
                        key={key}
                        label={jobName(key, language)}
                        selected={jobChoice === key}
                        onPress={() => {
                          setJobChoice(key);
                          setJobError('');
                        }}
                      />
                    ))}
                  </View>
                  {jobChoice === 'other' && (
                    <>
                      <Text style={styles.fieldLabel}>{t.jobNote}</Text>
                      <View style={[input.box, jobError === t.jobNoteError && input.error]}>
                        <TextInput
                          style={input.text}
                          value={jobNoteText}
                          onChangeText={(value) => {
                            setJobNoteText(value);
                            setJobError('');
                          }}
                          placeholder={t.jobNotePlaceholder}
                          placeholderTextColor={colors.textMuted}
                          maxLength={30}
                          accessibilityLabel={t.jobNote}
                        />
                      </View>
                    </>
                  )}
                  <FieldError message={jobError} />
                  {editButtons(() => setEditingJob(false), saveJob)}
                </>
              ) : (
                <Text style={styles.work}>
                  {jobLabel(settings?.job, language, settings?.jobNote) || '—'}
                </Text>
              )}
              <View style={styles.platformRow}>
                <Text style={type.muted}>{t.platforms}</Text>
                {platforms.length === 0 && <Text style={type.muted}>{t.noIncome}</Text>}
                {platforms.map((p) => (
                  <Text key={p.id} style={styles.pill}>
                    {entryLabel(p, language)}
                  </Text>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={[type.caps, styles.caps]}>{t.billsTitle}</Text>
                {!editingBills && settings && cardAction(t.edit, startEditBills, t.editBills)}
              </View>

              {editingBills ? (
                <>
                  <View style={[input.box, styles.billsBox]}>
                    <Text style={styles.prefix}>RM</Text>
                    <TextInput
                      style={[input.text, styles.billsInput]}
                      value={billsText}
                      onChangeText={(value) => {
                        setBillsText(value.replace(/[^0-9.]/g, ''));
                        setBillsError('');
                      }}
                      keyboardType="decimal-pad"
                      accessibilityLabel={t.editBills}
                      autoFocus
                    />
                  </View>
                  <FieldError message={billsError} />
                  {editButtons(() => setEditingBills(false), saveBills)}
                </>
              ) : (
                <Text style={styles.work}>{formatRM(bills)}</Text>
              )}
              <Text style={type.muted}>
                {t.billsNote} ({formatRM(bills / 30)} {t.perDay})
              </Text>
            </View>
          </>
        )}

        <View style={styles.menuList}>
          {menu.map(([label, icon, action]) => menuRow(label, icon, action))}
          {menuRow(t.logout, 'log-out-outline', confirmLogout, true)}
        </View>
      </ScrollView>

      <BottomTabs language={language} active="profile" onChange={onTab} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.screen, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.onPrimary },
  userText: { flex: 1 },
  name: { fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: colors.text },
  nameInput: { fontSize: fontSizes.lg, paddingVertical: spacing.sm },
  card: { ...card, marginTop: spacing.lg },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  caps: { flexShrink: 1 },
  cardAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: touch.min,
    paddingLeft: spacing.sm,
  },
  work: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.text, marginBottom: spacing.sm },
  platformRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs + 2 },
  pill: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    overflow: 'hidden',
  },
  billsBox: { marginTop: spacing.xs },
  prefix: { fontSize: fontSizes.md, color: colors.textMuted, marginRight: spacing.sm },
  billsInput: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.sm },
  fieldLabel: { ...type.body, fontWeight: fontWeights.semibold, marginTop: spacing.xs, marginBottom: spacing.sm },
  editRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginVertical: spacing.sm },
  menuList: {
    marginTop: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  menu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  lastRow: { borderBottomWidth: 0 },
  menuPressed: { backgroundColor: colors.card },
  menuPressedDanger: { backgroundColor: colors.dangerSoft },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconDanger: { backgroundColor: colors.dangerSoft },
  menuText: { flex: 1, fontSize: fontSizes.md, color: colors.text },
  menuTextDanger: { color: colors.danger, fontWeight: fontWeights.semibold },
});
