import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import { Text, TextInput } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import BottomTabs from '../components/BottomTabs';
import { getSettings, saveSettings, getTransactions } from '../logic/storage';
import { formatRM } from '../logic/calculations';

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
    soon: 'Coming in a future version.',
    helpText:
      'Record what you earn and spend. Safe Spend sets aside money for your bills, then shows how much you can safely spend today.',
    noIncome: 'No income recorded yet',
    perDay: 'a day',
    save: 'Save',
    cancel: 'Cancel',
    billsError: 'Enter an amount like 600 or 600.50 (0 if you have none).',
    saveFailed: 'Could not save. Please try again.',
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
    soon: 'Akan datang dalam versi akan datang.',
    helpText:
      'Rekod pendapatan dan belanja anda. Safe Spend asingkan wang untuk bil anda, kemudian tunjuk berapa yang selamat dibelanjakan hari ini.',
    noIncome: 'Belum ada pendapatan direkod',
    perDay: 'sehari',
    save: 'Simpan',
    cancel: 'Batal',
    billsError: 'Masukkan jumlah seperti 600 atau 600.50 (0 jika tiada).',
    saveFailed: 'Tidak dapat disimpan. Sila cuba lagi.',
  },
};

export default function ProfileScreen({ language, onTab, onSettings, onLogout }) {
  const t = content[language];
  const [settings, setSettings] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [editing, setEditing] = useState(false);
  const [billsText, setBillsText] = useState('');
  const [billsError, setBillsError] = useState('');

  // Runs every time Profile is opened
  useEffect(() => {
    Promise.all([getSettings(), getTransactions()]).then(([saved, list]) => {
      setSettings(saved);
      // "Income from": every different place the user has recorded income from
      const sources = list.filter((entry) => entry.type === 'income').map((entry) => entry.category);
      setPlatforms([...new Set(sources)]);
    });
  }, []);

  const name = settings?.name || '';
  const phone = settings?.phone ? '+60 ' + settings.phone : '';
  const bills = settings ? settings.monthlyBills : 0;

  const startEdit = () => {
    setBillsText(String(bills));
    setBillsError('');
    setEditing(true);
  };

  const saveBills = async () => {
    const text = billsText.trim();
    // 0 is allowed (no bills); otherwise a normal money amount
    if (!/^\d+(\.\d{1,2})?$/.test(text) || Number(text) > 100000) {
      setBillsError(t.billsError);
      return;
    }
    try {
      await saveSettings({ monthlyBills: Number(text) });
      setSettings(await getSettings());
      setEditing(false);
    } catch {
      setBillsError(t.saveFailed);
    }
  };

  const menu = [
    [t.settings, onSettings],
    [t.pin, () => Alert.alert(t.pin, t.soon, undefined, { cancelable: true })],
    [t.help, () => Alert.alert('Safe Spend', t.helpText, undefined, { cancelable: true })],
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t.title}</Text>

        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{name ? name[0].toUpperCase() : '👤'}</Text>
          </View>
          <View style={styles.userText}>
            <Text style={styles.name}>{name || '—'}</Text>
            {phone !== '' && <Text style={styles.muted}>{phone}</Text>}
          </View>
          <Pressable style={styles.small}>
            <Text style={styles.smallText}>{t.edit}</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.smallCaps}>{t.myWork}</Text>
            <Text style={styles.link}>{t.change}</Text>
          </View>
          <Text style={styles.work}>{settings?.job || '—'}</Text>
          <View style={styles.platformRow}>
            <Text style={styles.muted}>{t.platforms}</Text>
            {platforms.length === 0 && <Text style={styles.muted}>{t.noIncome}</Text>}
            {platforms.map((p) => (
              <Text key={p} style={styles.pill}>
                {p}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.smallCaps}>{t.billsTitle}</Text>
            {!editing && settings && (
              <Pressable onPress={startEdit} hitSlop={10}>
                <Text style={styles.link}>{t.edit}</Text>
              </Pressable>
            )}
          </View>

          {editing ? (
            <>
              <View style={styles.billsInput}>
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
              <View style={styles.editRow}>
                <Pressable style={styles.small} onPress={() => setEditing(false)}>
                  <Text style={styles.smallText}>{t.cancel}</Text>
                </Pressable>
                <Pressable style={[styles.small, styles.primaryFill]} onPress={saveBills}>
                  <Text style={[styles.smallText, styles.onPrimary]}>{t.save}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Text style={styles.work}>{formatRM(bills)}</Text>
          )}
          <Text style={styles.muted}>
            {t.billsNote} ({formatRM(bills / 30)} {t.perDay})
          </Text>
        </View>

        {menu.map(([label, action]) => (
          <Pressable key={label} style={styles.menu} onPress={action}>
            <Text style={styles.menuText}>{label}</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}

        <Pressable style={styles.menu} onPress={onLogout}>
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
  smallCaps: { flexShrink: 1, fontSize: 11, fontWeight: '700', color: colors.textMuted },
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
  billsInput: {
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