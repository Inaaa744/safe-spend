// OverviewScreen.js — "Your money at a glance": totals, income vs expenses and spending breakdown
import { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from '../components/ScaledText';
import Screen from '../components/Screen';
import Button from '../components/Button';
import BottomTabs from '../components/BottomTabs';
import LoadError from '../components/LoadError';
import Amount from '../components/Amount';
import {
  colors,
  fontSizes,
  fontWeights,
  kinds,
  radius,
  spacing,
  type,
  card,
  chartNeutral,
} from '../theme';
import { getTransactions } from '../logic/storage';
import { getSafeToSpend, formatRM } from '../logic/calculations';

const content = {
  EN: {
    title: 'Your money at a glance',
    sub: 'A summary of your recorded transactions.',
    income: 'TOTAL INCOME',
    expenses: 'TOTAL EXPENSES',
    safe: 'SAFE TO SPEND',
    // Which days each number covers
    allTime: 'All time',
    today: 'Today',
    vs: 'Income vs Expenses',
    incomeLabel: 'Income',
    expenseLabel: 'Expenses',
    breakdown: 'Spending breakdown',
    work: 'Work expenses',
    personal: 'Personal expenses',
    split: 'See work vs personal',
  },
  BM: {
    title: 'Wang anda sepintas lalu',
    sub: 'Ringkasan transaksi yang direkodkan.',
    income: 'JUMLAH PENDAPATAN',
    expenses: 'JUMLAH BELANJA',
    safe: 'SELAMAT DIBELANJAKAN',
    allTime: 'Sepanjang masa',
    today: 'Hari ini',
    vs: 'Pendapatan vs Belanja',
    incomeLabel: 'Pendapatan',
    expenseLabel: 'Belanja',
    breakdown: 'Pecahan perbelanjaan',
    work: 'Belanja kerja',
    personal: 'Belanja peribadi',
    split: 'Lihat kerja vs peribadi',
  },
};

// formatRM, but shows "- RM 5.00" instead of "RM -5.00"
const money = (value) => (value < 0 ? '- ' + formatRM(-value) : formatRM(value));

// Add up all saved transactions
function getTotals(transactions) {
  const totals = { income: 0, expenses: 0, work: 0, personal: 0 };
  transactions.forEach((entry) => {
    if (entry.type === 'income') {
      totals.income += entry.amount;
    } else {
      totals.expenses += entry.amount;
      // Same rule as calculations.js: anything not marked work counts as personal
      if (entry.kind === 'work') totals.work += entry.amount;
      else totals.personal += entry.amount;
    }
  });
  return totals;
}

export default function OverviewScreen({ language, onTab, onSplit }) {
  const t = content[language];
  const [totals, setTotals] = useState(getTotals([]));
  const [safe, setSafe] = useState(0);
  const [hasIncome, setHasIncome] = useState(false); // any income recorded today
  const [failed, setFailed] = useState(false); // true when the data could not be loaded

  const load = () =>
    Promise.all([getTransactions(), getSafeToSpend()])
      .then(([list, summary]) => {
        setTotals(getTotals(list));
        setSafe(summary.safeToSpend);
        setHasIncome(summary.hasIncome);
        setFailed(false);
      })
      .catch((error) => {
        console.log('Overview load error:', error);
        setFailed(true);
      });

  // Runs every time Overview is opened. Safe to Spend comes from the same
  // function as Home, so both screens always show the same amount.
  useEffect(() => {
    load();
  }, []);

  // The bigger of the two fills the whole bar
  const biggest = Math.max(totals.income, totals.expenses);
  const width = (value) => (biggest > 0 ? Math.round((value / biggest) * 100) : 0) + '%';
  const incomeWidth = width(totals.income);
  const expenseWidth = width(totals.expenses);

  // Labelled bars: name and amount above each, so it never relies on colour
  const bars = [
    [t.incomeLabel, totals.income, incomeWidth, kinds.income.chart],
    [t.expenseLabel, totals.expenses, expenseWidth, chartNeutral],
  ];

  const breakdown = [
    [t.work, totals.work, kinds.work],
    [t.personal, totals.personal, kinds.personal],
  ];

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={type.screenTitle} accessibilityRole="header">
          {t.title}
        </Text>
        <Text style={styles.sub}>{t.sub}</Text>

        {failed ? (
          <LoadError language={language} onRetry={load} />
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={type.caps}>{t.income}</Text>
              <Text style={styles.period}>{t.allTime}</Text>
              <Text style={styles.big}>{money(totals.income)}</Text>
            </View>

            <View style={styles.two}>
              <View style={styles.box}>
                <Text style={type.caps}>{t.expenses}</Text>
                <Text style={styles.period}>{t.allTime}</Text>
                <Text style={styles.value}>{money(totals.expenses)}</Text>
              </View>
              <View style={styles.box}>
                <Text style={type.caps}>{t.safe}</Text>
                <Text style={styles.period}>{t.today}</Text>
                {/* Red with a warning icon below zero, the same as Home; neutral
                    before today's first income, matching Home's grey hint */}
                <Amount value={safe} style={styles.value} neutral={!hasIncome} />
              </View>
            </View>

            <Text style={styles.section} accessibilityRole="header">
              {t.vs} <Text style={styles.sectionPeriod}>· {t.allTime}</Text>
            </Text>
            <View style={styles.panel}>
              {bars.map(([label, value, barWidth, color]) => (
                <View key={label} style={styles.barRow}>
                  <View style={styles.barLabels}>
                    <Text style={styles.barLabel}>{label}</Text>
                    <Text style={styles.barValue}>{money(value)}</Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: barWidth, backgroundColor: color }]} />
                  </View>
                </View>
              ))}
            </View>

            <Text style={styles.section} accessibilityRole="header">
              {t.breakdown} <Text style={styles.sectionPeriod}>· {t.allTime}</Text>
            </Text>
            {breakdown.map(([label, value, kind]) => (
              <View key={label} style={styles.rowBetween}>
                <View style={[styles.kindIcon, { backgroundColor: kind.background }]}>
                  <Ionicons name={kind.icon} size={16} color={kind.text} />
                </View>
                <Text style={styles.body}>{label}</Text>
                <Text style={styles.bold}>{money(value)}</Text>
              </View>
            ))}

            <Button
              title={t.split}
              icon="pie-chart-outline"
              variant="outline"
              onPress={onSplit}
              style={styles.button}
            />
          </>
        )}
      </ScrollView>

      <BottomTabs language={language} active="overview" onChange={onTab} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.screen, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  sub: { ...type.muted, marginTop: spacing.xxs },
  hero: { ...card, marginTop: spacing.lg },
  period: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: spacing.xxs },
  sectionPeriod: { fontSize: fontSizes.sm, fontWeight: fontWeights.regular, color: colors.textMuted },
  big: { fontSize: fontSizes.xxl + 4, fontWeight: fontWeights.bold, color: colors.text, marginTop: spacing.xs },
  two: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  box: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  value: { fontSize: fontSizes.xl - 2, fontWeight: fontWeights.bold, color: colors.text, marginTop: spacing.xs },
  section: { ...type.sectionTitle, marginTop: spacing.xxl, marginBottom: spacing.sm },
  panel: { ...card, gap: spacing.md },
  barRow: { gap: spacing.xs + 2 },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  barLabel: { ...type.muted, flexShrink: 1 },
  barValue: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: colors.text },
  track: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.pill },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  kindIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, fontSize: fontSizes.md, color: colors.text },
  bold: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  button: { marginTop: spacing.xl },
});
