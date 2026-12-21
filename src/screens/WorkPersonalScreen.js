// WorkPersonalScreen.js — Work vs Personal: split of expenses, and moving entries between the two
import { useEffect, useState } from 'react';
import { View, ScrollView, Alert, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from '../components/ScaledText';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Button from '../components/Button';
import Tag from '../components/Tag';
import SourceIcon from '../components/SourceIcon';
import LoadError from '../components/LoadError';
import Amount from '../components/Amount';
import DonutChart, { percentages } from '../components/DonutChart';
import { colors, fontSizes, fontWeights, kinds, radius, spacing, type, card } from '../theme';
import { getTransactions, updateTransaction } from '../logic/storage';
import { getSafeToSpend, formatRM } from '../logic/calculations';
import { isToday, formatTime } from '../utils/dates';
import { entryLabel } from '../constants/categories';

const content = {
  EN: {
    header: 'Work vs Personal',
    keptFromWork: 'KEPT FROM WORK',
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
    keptFromWork: 'BAKI DARI KERJA',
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
  hasIncome: false,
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
  // Before today's first income, a negative amount is not a warning yet:
  // show it neutral, the same as Home and Overview
  const noIncome = !summary.hasIncome;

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
      <Text style={[type.muted, styles.none]}>{t.none}</Text>
    ) : (
      items.map((item) => (
        <View key={item.id} style={styles.item}>
          <SourceIcon name={item.category} kind={item.kind} size={36} />
          <View style={styles.itemText}>
            <Text style={styles.itemTitle}>{entryLabel(item, language)}</Text>
            <Text style={type.muted}>
              {formatRM(item.amount)} · {formatTime(item.date)}
            </Text>
          </View>
          <Button
            compact
            variant="outline"
            icon="swap-horizontal"
            title={toPersonal ? t.toPersonal : t.toWork}
            onPress={() => move(item, toPersonal)}
            disabled={moving}
            style={styles.move}
          />
        </View>
      ))
    );

  // Heading above each list: the group's tag and its total
  const listHeader = (kind, label, total) => (
    <View style={styles.listHeader}>
      <Tag kind={kind} label={label} />
      <Text style={styles.bold}>{money(total)}</Text>
    </View>
  );

  return (
    <Screen>
      <ScreenHeader language={language} title={t.header} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.container}>
        {failed ? (
          <LoadError language={language} onRetry={load} />
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={type.caps}>{t.keptFromWork}</Text>
              <Amount
                value={summary.keptFromWork}
                style={styles.big}
                iconSize={24}
                neutral={noIncome}
              />
              <Text style={type.muted}>
                {t.earned} {money(earned)} − {t.workCosts.toLowerCase()} {money(workTotal)}
              </Text>
            </View>

            <View style={styles.chartCard}>
              <Text style={styles.chartTitle} accessibilityRole="header">
                {t.chartTitle}
              </Text>
              <DonutChart
                segments={segments}
                format={money}
                centerLabel={t.total}
                accessibilityLabel={chartLabel}
              />
              <View style={styles.safeRow}>
                <Ionicons name="wallet-outline" size={20} color={colors.primary} />
                <Text style={styles.safeLabel}>{t.safe}</Text>
                <Amount value={safe} style={styles.safeValue} neutral={noIncome} />
              </View>
            </View>

            {listHeader('work', t.workList, workTotal)}
            {list(work, true)}

            {listHeader('personal', t.personalList, personalTotal)}
            {list(personal, false)}

            <View style={styles.noteRow}>
              <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
              <Text style={[type.muted, styles.note]}>{t.note}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.screen, paddingTop: spacing.xs, paddingBottom: spacing.xxxl },
  hero: { ...card },
  big: { fontSize: fontSizes.xxl + 6, fontWeight: fontWeights.bold, color: colors.text, marginTop: spacing.xxs },
  chartCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  chartTitle: { ...type.sectionTitle, marginBottom: spacing.md },
  safeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  safeLabel: { flex: 1, fontSize: fontSizes.md, color: colors.text },
  safeValue: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xxl,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bold: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemText: { flex: 1 },
  itemTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.semibold, color: colors.text },
  move: { maxWidth: '50%' },
  none: { paddingVertical: spacing.md },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginTop: spacing.xl },
  note: { flex: 1, lineHeight: 20 },
});
