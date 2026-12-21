import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import LoadError from '../components/LoadError';
import { colors, fontSizes, kinds } from '../theme';
import { getTransactions, updateTransaction } from '../logic/storage';
import { getSafeToSpend, formatRM } from '../logic/calculations';
import { isToday, formatTime } from '../utils/dates';
import { categoryLabel } from '../categories';

const content = {
  EN: {
    header: 'Work vs Personal',
    safeFromWork: 'SAFE FROM WORK',
    earned: 'Earned',
    workCosts: 'Work costs',
    personal: 'Personal',
    bills: 'Set aside for bills',
    safe: 'Safe to spend',
    workList: 'WORK COSTS',
    personalList: 'PERSONAL',
    toPersonal: 'Move to Personal',
    toWork: 'Move to Work',
    none: 'Nothing here today.',
    moveFailed: "Couldn't move this entry",
    tryAgain: 'Check your internet and try again.',
    note: 'Something in the wrong group? Move it. The expense is kept, and your Safe-to-Spend stays the same because all expenses are counted.',
  },
  BM: {
    header: 'Kerja vs Peribadi',
    safeFromWork: 'SELAMAT DARI KERJA',
    earned: 'Pendapatan',
    workCosts: 'Kos kerja',
    personal: 'Peribadi',
    bills: 'Diketepikan untuk bil',
    safe: 'Selamat dibelanjakan',
    workList: 'KOS KERJA',
    personalList: 'PERIBADI',
    toPersonal: 'Pindah ke Peribadi',
    toWork: 'Pindah ke Kerja',
    none: 'Tiada apa-apa hari ini.',
    moveFailed: 'Tidak dapat memindahkan catatan ini',
    tryAgain: 'Semak sambungan internet anda dan cuba lagi.',
    note: 'Salah kumpulan? Pindahkan. Belanja kekal direkod, dan jumlah Selamat Dibelanjakan tidak berubah kerana semua belanja dikira.',
  },
};

// formatRM, but shows "- RM 5.00" instead of "RM -5.00"
const money = (value) => (value < 0 ? '- ' + formatRM(-value) : formatRM(value));

const emptySummary = {
  earned: 0,
  workCosts: 0,
  personalSpent: 0,
  billsSetAside: 0,
  keptFromWork: 0,
  safeToSpend: 0,
};

export default function WorkPersonalScreen({ language, onBack }) {
  const t = content[language];
  const [summary, setSummary] = useState(emptySummary);
  const [work, setWork] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [moving, setMoving] = useState(false);
  const [failed, setFailed] = useState(false); // true when the data could not be loaded

  // Load today's numbers and today's expenses
  const load = () =>
    Promise.all([getSafeToSpend(), getTransactions()])
      .then(([todaySummary, list]) => {
        const expenses = list.filter((entry) => entry.type === 'expense' && isToday(entry.date));
        setSummary(todaySummary);
        setWork(expenses.filter((entry) => entry.kind === 'work'));
        setPersonal(expenses.filter((entry) => entry.kind !== 'work'));
        setFailed(false);
      })
      .catch((error) => {
        console.log('Work vs Personal load error:', error);
        setFailed(true);
      });

  // Runs every time this screen is opened
  useEffect(() => {
    load();
  }, []);

  const workTotal = summary.workCosts;
  const personalTotal = summary.personalSpent;
  const earned = summary.earned;
  const bills = summary.billsSetAside;
  const safe = summary.safeToSpend;
  const share = (value) => ({ flex: Math.max(value, 0.001) });

  // Save the new group, then reload so every number on screen is up to date
  const move = async (item, toPersonal) => {
    if (moving) return;
    setMoving(true);
    try {
      await updateTransaction(item.id, { kind: toPersonal ? 'personal' : 'work' });
    } catch (error) {
      console.log('updateTransaction error:', error);
      Alert.alert(t.moveFailed, t.tryAgain, [{ text: 'OK' }], { cancelable: true });
      setMoving(false);
      return;
    }
    await load(); // shows its own message if it fails
    setMoving(false);
  };

  const list = (items, toPersonal) =>
    items.length === 0 ? (
      <Text style={[styles.muted, styles.none]}>{t.none}</Text>
    ) : (
      items.map((item) => (
        <View key={item.id} style={styles.item}>
          <View style={styles.itemText}>
            <Text style={styles.itemTitle}>{categoryLabel(item.category, language)}</Text>
            <Text style={styles.muted}>
              {formatRM(item.amount)} · {formatTime(item.date)}
            </Text>
          </View>
          <Pressable
            style={[styles.move, moving && styles.disabled]}
            onPress={() => move(item, toPersonal)}
            disabled={moving}
          >
            <Text style={styles.moveText}>{toPersonal ? t.toPersonal : t.toWork}</Text>
          </Pressable>
        </View>
      ))
    );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.headerText}>{t.header}</Text>
        <View style={styles.back} />
      </View>

      {failed ? (
        <LoadError language={language} onRetry={load} />
      ) : (
        <>
          <View style={styles.hero}>
            <Text style={styles.smallCaps}>{t.safeFromWork}</Text>
            <Text style={styles.big}>{money(summary.keptFromWork)}</Text>
            <Text style={styles.muted}>
              {t.earned} {money(earned)} − {t.workCosts.toLowerCase()} {money(workTotal)}
            </Text>

            <View style={styles.bar}>
              <View style={[styles.seg, styles.segDark, share(workTotal)]} />
              <View style={[styles.seg, styles.segMid, share(personalTotal)]} />
              <View style={[styles.seg, styles.segLight, share(bills)]} />
              <View style={[styles.seg, styles.segSafe, share(safe)]} />
            </View>

            {[
              [t.workCosts, workTotal, styles.segDark],
              [t.personal, personalTotal, styles.segMid],
              [t.bills, bills, styles.segLight],
              [t.safe, safe, styles.segSafe],
            ].map(([label, value, swatch]) => (
              <View key={label} style={styles.legend}>
                <View style={[styles.dot, swatch]} />
                <Text style={styles.legendText}>{label}</Text>
                <Text style={styles.legendValue}>{money(value)}</Text>
              </View>
            ))}
          </View>

          <View style={styles.listHeader}>
            <Text style={styles.smallCaps}>{t.workList}</Text>
            <Text style={styles.bold}>{money(workTotal)}</Text>
          </View>
          {list(work, true)}

          <View style={styles.listHeader}>
            <Text style={styles.smallCaps}>{t.personalList}</Text>
            <Text style={styles.bold}>{money(personalTotal)}</Text>
          </View>
          {list(personal, false)}

          <Text style={[styles.muted, styles.note]}>{t.note}</Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerText: { flexShrink: 1, textAlign: 'center', fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  hero: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginTop: 8,
  },
  smallCaps: { flexShrink: 1, fontSize: fontSizes.xs, fontWeight: '700', color: colors.textMuted },
  big: { fontSize: 36, fontWeight: 'bold', color: colors.text, marginTop: 2 },
  muted: { fontSize: fontSizes.small, color: colors.textMuted },
  bar: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', marginTop: 14, marginBottom: 10 },
  seg: { height: 14 },
  segDark: { backgroundColor: kinds.work.chart },
  segMid: { backgroundColor: kinds.personal.chart },
  segLight: { backgroundColor: kinds.bills.chart },
  segSafe: { backgroundColor: colors.primary },
  legend: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  legendText: { flex: 1, marginRight: 8, fontSize: fontSizes.small, color: colors.text },
  legendValue: { fontSize: fontSizes.small, fontWeight: '700', color: colors.text },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 22,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bold: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemText: { flex: 1 },
  itemTitle: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  move: { maxWidth: '50%', borderWidth: 1, borderColor: colors.primary, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10 },
  moveText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.primary, textAlign: 'center' },
  disabled: { opacity: 0.4 },
  none: { paddingVertical: 12 },
  note: { marginTop: 20, lineHeight: 20 },
});