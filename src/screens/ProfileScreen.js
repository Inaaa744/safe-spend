import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import { Text, TextInput } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import BottomTabs from '../components/BottomTabs';
import LoadError from '../components/LoadError';
import { loadSettings, saveSettings, getTransactions } from '../logic/storage';
import { formatRM } from '../logic/calculations';
import { validateBills } from '../logic/validation';
import { JOB_KEYS, jobKey, jobName, jobLabel } from '../jobs';
import { categoryLabel } from '../categories';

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
    jobError: 'Pick the work you do.',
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
    jobError: 'Pilih kerja yang anda buat.',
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
  const [jobError, setJobError] = useState('');
  const [failed, setFailed] = useState(false); // true when the data could not be loaded

  const load = () =>
    Promise.all([loadSettings(), getTransactions()])
      .then(([saved, list]) => {
        setSettings(saved);
        // "Income from": every different place the user has recorded income from.
        // Entries come back with the source's key, so EN and BM entries of the
        // same source count once; the label is picked when it is shown.
        const sources = list.filter((entry) => entry.type === 'income').map((entry) => entry.category);
        setPlatforms([...new Set(sources)]);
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
    setJobError('');
    setEditingJob(true);
  };

  const saveJob = async () => {
    if (jobChoice === '') {
      setJobError(t.jobError);
      return;
    }
    // Saved as a key, the same way Sign Up saves it
    if (await save({ job: jobChoice }, setJobError)) setEditingJob(false);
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
      <Pressable style={styles.small} onPress={onCancel} accessibilityRole="button">
        <Text style={styles.smallText}>{t.cancel}</Text>
      </Pressable>
      <Pressable style={[styles.small, styles.primaryFill]} onPress={onSave} accessibilityRole="button">
        <Text style={[styles.smallText, styles.onPrimary]}>{t.save}</Text>
      </Pressable>
    </View>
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
    [t.settings, onSettings],
    // Hidden for now – Future Work: Change PIN
    // [t.pin, () => Alert.alert(t.pin, t.soon, undefined, { cancelable: true })],
    [t.help, () => Alert.alert('Safe Spend', t.helpText, undefined, { cancelable: true })],
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t.title}</Text>

        {failed ? (
          <LoadError language={language} onRetry={load} />
        ) : (
          <>
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{name ? name[0].toUpperCase() : '👤'}</Text>
              </View>
              <View style={styles.userText}>
                {editingName ? (
                  <View style={styles.inputBox}>
                    <TextInput
                      style={[styles.input, styles.nameInput]}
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
                {phone !== '' && <Text style={styles.muted}>{phone}</Text>}
              </View>
              {!editingName && settings && (
                <Pressable
                  style={styles.small}
                  onPress={startEditName}
                  accessibilityRole="button"
                  accessibilityLabel={t.editName}
                >
                  <Text style={styles.smallText}>{t.edit}</Text>
                </Pressable>
              )}
            </View>
            {editingName && (
              <>
                {nameError !== '' && <Text style={styles.error}>{nameError}</Text>}
                {editButtons(() => setEditingName(false), saveName)}
              </>
            )}

            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.smallCaps}>{t.myWork}</Text>
                {!editingJob && settings && (
                  <Pressable
                    onPress={startEditJob}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={t.changeWork}
                  >
                    <Text style={styles.link}>{t.change}</Text>
                  </Pressable>
                )}
              </View>
              {editingJob ? (
                <>
                  <View style={styles.chips}>
                    {JOB_KEYS.map((key) => (
                      <Pressable
                        key={key}
                        onPress={() => {
                          setJobChoice(key);
                          setJobError('');
                        }}
                        style={[styles.chip, jobChoice === key && styles.primaryFill]}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: jobChoice === key }}
                      >
                        <Text style={[styles.chipText, jobChoice === key && styles.onPrimary]}>
                          {jobChoice === key ? '✓ ' : ''}
                          {jobName(key, language)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  {jobError !== '' && <Text style={styles.error}>{jobError}</Text>}
                  {editButtons(() => setEditingJob(false), saveJob)}
                </>
              ) : (
                <Text style={styles.work}>{jobLabel(settings?.job, language) || '—'}</Text>
              )}
              <View style={styles.platformRow}>
                <Text style={styles.muted}>{t.platforms}</Text>
                {platforms.length === 0 && <Text style={styles.muted}>{t.noIncome}</Text>}
                {platforms.map((p) => (
                  <Text key={p} style={styles.pill}>
                    {categoryLabel(p, language)}
                  </Text>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.smallCaps}>{t.billsTitle}</Text>
                {!editingBills && settings && (
                  <Pressable onPress={startEditBills} hitSlop={10} accessibilityRole="button">
                    <Text style={styles.link}>{t.edit}</Text>
                  </Pressable>
                )}
              </View>

              {editingBills ? (
                <>
                  <View style={styles.inputBox}>
                    <Text style={styles.prefix}>RM</Text>
                    <TextInput
                      style={styles.input}
                      value={billsText}
                      onChangeText={(value) => {
                        setBillsText(value.replace(/[^0-9.]/g, ''));
                        setBillsError('');
                      }}
                      keyboardType="decimal-pad"
                      autoFocus
                    />
                  </View>
                  {billsError !== '' && <Text style={styles.error}>{billsError}</Text>}
                  {editButtons(() => setEditingBills(false), saveBills)}
                </>
              ) : (
                <Text style={styles.work}>{formatRM(bills)}</Text>
              )}
              <Text style={styles.muted}>
                {t.billsNote} ({formatRM(bills / 30)} {t.perDay})
              </Text>
            </View>
          </>
        )}

        {menu.map(([label, action]) => (
          <Pressable key={label} style={styles.menu} onPress={action}>
            <Text style={styles.menuText}>{label}</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}

        <Pressable style={styles.menu} onPress={confirmLogout} accessibilityRole="button">
          <Text style={styles.menuText}>{t.logout}</Text>
        </Pressable>
      </ScrollView>

      <BottomTabs language={language} active="profile" onChange={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: 'bold', color: colors.onPrimary },
  userText: { flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted },
  small: { borderWidth: 1, borderColor: colors.primary, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 },
  smallText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.primary },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginTop: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  smallCaps: { flexShrink: 1, fontSize: fontSizes.xs, fontWeight: '700', color: colors.textMuted },
  link: { fontSize: fontSizes.small, fontWeight: '700', color: colors.primary },
  work: { fontSize: 22, fontWeight: 'bold', color: colors.text, marginVertical: 6 },
  platformRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  pill: {
    fontSize: fontSizes.small,
    fontWeight: '600',
    color: colors.text,
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 8,
    overflow: 'hidden',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  prefix: { fontSize: fontSizes.body, color: colors.textMuted, marginRight: 8 },
  input: { flex: 1, paddingVertical: 10, fontSize: 20, fontWeight: 'bold', color: colors.text },
  nameInput: { fontSize: 18, paddingVertical: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.background,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipText: { fontSize: fontSizes.small, color: colors.text },
  error: { fontSize: fontSizes.small, color: colors.danger, marginTop: 6 },
  editRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginVertical: 8 },
  primaryFill: { backgroundColor: colors.primary, borderColor: colors.primary },
  onPrimary: { color: colors.onPrimary },
  menu: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuText: { flexShrink: 1, fontSize: fontSizes.body, color: colors.text },
  chevron: { fontSize: 22, color: colors.textMuted },
});