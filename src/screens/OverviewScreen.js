import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import BottomTabs from '../components/BottomTabs';
import { sampleOverview } from '../sampleData';

const content = {
  EN: {
    title: 'Your money at a glance',
    sub: 'A summary of your recorded transactions.',
    income: 'TOTAL INCOME',
    expenses: 'TOTAL EXPENSES',
    safe: 'SAFE TO SPEND',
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
    vs: 'Pendapatan vs Belanja',
    incomeLabel: 'Pendapatan',
    expenseLabel: 'Belanja',
    breakdown: 'Pecahan perbelanjaan',
    work: 'Belanja kerja',
    personal: 'Belanja peribadi',
    split: 'Lihat kerja vs peribadi',
  },
};

const money = (value) =>
  'RM ' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function OverviewScreen({ language, onTab, onSplit }) {
  const t = content[language];
  const o = sampleOverview;
  const incomeWidth = '100%';
  const expenseWidth = Math.round((o.expenses / o.income) * 100) + '%';

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t.title}</Text>
        <Text style={styles.muted}>{t.sub}</Text>

        <View style={styles.hero}>
          <Text style={styles.smallCaps}>{t.income}</Text>
          <Text style={styles.big}>{money(o.income)}</Text>
        </View>

        <View style={styles.two}>
          <View style={styles.box}>
            <Text style={styles.smallCaps}>{t.expenses}</Text>
            <Text style={styles.value}>{money(o.expenses)}</Text>
          </View>
          <View style={styles.box}>
            <Text style={styles.smallCaps}>{t.safe}</Text>
            <Text style={styles.value}>{money(o.safe)}</Text>
          </View>
        </View>

        <Text style={styles.section}>{t.vs}</Text>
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

        <Text style={styles.section}>{t.breakdown}</Text>
        <View style={styles.rowBetween}>
          <Text style={styles.body}>{t.work}</Text>
          <Text style={styles.bold}>{money(o.work)}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.body}>{t.personal}</Text>
          <Text style={styles.bold}>{money(o.personal)}</Text>
        </View>

        <Pressable style={styles.button} onPress={onSplit}>
          <Text style={styles.buttonText}>{t.split}</Text>
        </Pressable>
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
  smallCaps: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  big: { fontSize: 32, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  two: { flexDirection: 'row', gap: 10, marginTop: 10 },
  box: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12 },
  value: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  section: { fontSize: fontSizes.body, fontWeight: 'bold', color: colors.text, marginTop: 22, marginBottom: 8 },
  panel: { backgroundColor: colors.card, borderRadius: 14, padding: 14 },
  barLabel: { fontSize: fontSizes.small, color: colors.textMuted, marginBottom: 4 },
  track: { height: 12, borderRadius: 6, backgroundColor: colors.background, marginBottom: 12, overflow: 'hidden' },
  fill: { height: 12, backgroundColor: colors.primary },
  fillSoft: { backgroundColor: '#5FA79F' },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  body: { fontSize: fontSizes.body, color: colors.text },
  bold: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text },
  button: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
});