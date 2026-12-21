import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import LoadError from '../components/LoadError';
import DonutChart, { percentages } from '../components/DonutChart';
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
    personalSpending: 'Personal spending',
    chartTitle: "Today's spending",
    total: 'Total',
    chartLabel: (parts, total) => `Donut chart of today's spending, total ${total}. ${parts}.`,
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
    personalSpending: 'Belanja peribadi',
    chartTitle: 'Perbelanjaan hari ini',
    total: 'Jumlah',
    chartLabel: (parts, total) => `Carta donut perbelanjaan hari ini, jumlah ${total}. ${parts}.`,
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

  // Where today's money went: work costs, personal spending and bills
  const segments = [
    { key: 'work', label: t.workCosts, value: workTotal, color: kinds.work.chart, icon: kinds.work.icon },
    {
      key: 'personal',
      label: t.personalSpending,
      value: personalTotal,
      color: kinds.personal.chart,
      icon: kinds.personal.icon,
    },
    { key: 'bills', label: t.bills, value: bills, color: kinds.bills.chart, icon: kinds.bills.icon },
  ];
  const shares = percentages(segments.map((s) => Math.max(0, s.value)));
  const chartTotal = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const chartLabel = t.chartLabel(
    segments.map((s, i) => `${s.label} ${money(s.value)}, ${shares[i]}%`).join('; '),
    money(chartTotal)
  );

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
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t.chartTitle}</Text>
            <DonutChart
              segments={segments}
              format={money}
              centerLabel={t.total}
              accessibilityLabel={chartLabel}
            />
            <View style={styles.safeRow}>
              <Text style={styles.safeLabel}>{t.safe}</Text>
              <Text style={styles.safeValue}>{money(safe)}</Text>
            </View>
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
  chartCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },
  chartTitle: { fontSize: fontSizes.md, fontWeight: '700', color: colors.text, marginBottom: 12 },
  safeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  safeLabel: { flexShrink: 1, fontSize: fontSizes.md, color: colors.text },
  safeValue: { fontSize: fontSizes.md, fontWeight: '700', color: colors.text },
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