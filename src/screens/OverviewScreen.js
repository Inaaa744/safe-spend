import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes, chartNeutral } from '../theme';
import BottomTabs from '../components/BottomTabs';
import LoadError from '../components/LoadError';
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
  const [earnedToday, setEarnedToday] = useState(0);
  const [failed, setFailed] = useState(false); // true when the data could not be loaded

  const load = () =>
    Promise.all([getTransactions(), getSafeToSpend()])
      .then(([list, summary]) => {
        setTotals(getTotals(list));
        setSafe(summary.safeToSpend);
        setEarnedToday(summary.earned);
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

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t.title}</Text>
        <Text style={styles.muted}>{t.sub}</Text>

        {failed ? (
          <LoadError language={language} onRetry={load} />
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={styles.smallCaps}>{t.income}</Text>
              <Text style={styles.period}>{t.allTime}</Text>
              <Text style={styles.big}>{money(totals.income)}</Text>
            </View>

            <View style={styles.two}>
              <View style={styles.box}>
                <Text style={styles.smallCaps}>{t.expenses}</Text>
                <Text style={styles.period}>{t.allTime}</Text>
                <Text style={styles.value}>{money(totals.expenses)}</Text>
              </View>
              <View style={styles.box}>
                <Text style={styles.smallCaps}>{t.safe}</Text>
                <Text style={styles.period}>{t.today}</Text>
                {/* Not red before today's first income, the same as Home */}
                <Text style={[styles.value, safe < 0 && earnedToday > 0 && styles.danger]}>
                  {money(safe)}
                </Text>
              </View>
            </View>

            <Text style={styles.section}>
              {t.vs} <Text style={styles.sectionPeriod}>· {t.allTime}</Text>
            </Text>
            <View style={styles.panel}>
              <Text style={styles.barLabel}>{t.incomeLabel}</Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: incomeWidth }]} />
              </View>
              <Text style={styles.barLabel}>{t.expenseLabel}</Text>
              <View style={styles.track}>
                <View style={[styles.fill, styles.fillSoft, { width: expenseWidth }]} />
              </View>
            </View>

            <Text style={styles.section}>
              {t.breakdown} <Text style={styles.sectionPeriod}>· {t.allTime}</Text>
            </Text>
            <View style={styles.rowBetween}>
              <Text style={styles.body}>{t.work}</Text>
              <Text style={styles.bold}>{money(totals.work)}</Text>
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.body}>{t.personal}</Text>
              <Text style={styles.bold}>{money(totals.personal)}</Text>
            </View>

            <Pressable style={styles.button} onPress={onSplit}>
              <Text style={styles.buttonText}>{t.split}</Text>
            </Pressable>
          </>
        )}
      </ScrollView>

      <BottomTabs language={language} active="overview" onChange={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 2 },
  hero: { backgroundColor: colors.card, borderRadius: 14, padding: 16, marginTop: 16 },
  smallCaps: { fontSize: fontSizes.xs, fontWeight: '700', color: colors.textMuted },
  period: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  sectionPeriod: { fontSize: fontSizes.small, fontWeight: '400', color: colors.textMuted },
  big: { fontSize: 32, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  two: { flexDirection: 'row', gap: 10, marginTop: 10 },
  box: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12 },
  value: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  danger: { color: colors.danger },
  section: { fontSize: fontSizes.body, fontWeight: 'bold', color: colors.text, marginTop: 22, marginBottom: 8 },
  panel: { backgroundColor: colors.card, borderRadius: 14, padding: 14 },
  barLabel: { fontSize: fontSizes.small, color: colors.textMuted, marginBottom: 4 },
  track: { height: 12, borderRadius: 6, backgroundColor: colors.background, marginBottom: 12, overflow: 'hidden' },
  fill: { height: 12, backgroundColor: colors.primary },
  fillSoft: { backgroundColor: chartNeutral },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  body: { flexShrink: 1, fontSize: fontSizes.body, color: colors.text },
  bold: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text },
  button: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, textAlign: 'center' },
});