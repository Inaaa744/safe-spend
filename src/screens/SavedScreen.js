// SavedScreen.js — "Transaction Saved!" confirmation after adding an entry
import { View, ScrollView, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from '../components/ScaledText';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { colors, fontSizes, fontWeights, spacing, type, card } from '../theme';
import { formatRM } from '../logic/calculations';
import { formatDateTime } from '../utils/dates';
import { entryLabel } from '../constants/categories';

const content = {
  EN: {
    title: 'Transaction Saved!',
    sub: 'Your transaction has been recorded successfully.',
    details: 'TRANSACTION DETAILS',
    type: 'Transaction type',
    amount: 'Amount',
    category: 'Category',
    when: 'Date & time',
    income: 'Income',
    expenseWork: 'Expense · Work',
    expensePersonal: 'Expense · Personal',
    back: 'Back to Dashboard',
    history: 'View Transaction History',
    foot: 'Your records are saved securely to your account.',
  },
  BM: {
    title: 'Transaksi Disimpan!',
    sub: 'Transaksi anda telah direkodkan dengan jayanya.',
    details: 'BUTIRAN TRANSAKSI',
    type: 'Jenis transaksi',
    amount: 'Jumlah',
    category: 'Kategori',
    when: 'Tarikh & masa',
    income: 'Pendapatan',
    expenseWork: 'Belanja · Kerja',
    expensePersonal: 'Belanja · Peribadi',
    back: 'Kembali ke Utama',
    history: 'Lihat Sejarah Transaksi',
    foot: 'Rekod anda disimpan dengan selamat dalam akaun anda.',
  },
};

export default function SavedScreen({ language, entry, onDashboard, onHistory }) {
  const t = content[language];
  const typeLabel =
    entry.type === 'income'
      ? t.income
      : entry.kind === 'work'
      ? t.expenseWork
      : t.expensePersonal;

  const rows = [
    [t.type, typeLabel],
    [t.amount, formatRM(entry.amount)],
    [t.category, entryLabel(entry, language)],
    [t.when, formatDateTime(entry.date, language)],
  ];

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.check} accessible={false}>
          <Ionicons name="checkmark" size={44} color={colors.onPrimary} />
        </View>
        <Text style={styles.title} accessibilityRole="header" accessibilityLiveRegion="polite">
          {t.title}
        </Text>
        <Text style={styles.sub}>{t.sub}</Text>

        <View style={styles.card}>
          <Text style={type.caps}>{t.details}</Text>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={[type.muted, styles.rowLabel]}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </View>

        <Button title={t.back} icon="home-outline" onPress={onDashboard} style={styles.first} />
        <Button
          title={t.history}
          icon="time-outline"
          variant="outline"
          onPress={onHistory}
          style={styles.second}
        />
        <View style={styles.footRow}>
          <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
          <Text style={[type.muted, styles.foot]}>{t.foot}</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxl,
  },
  check: {
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    borderWidth: 6,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...type.screenTitle, fontSize: fontSizes.xxl, textAlign: 'center', marginTop: spacing.lg },
  sub: { ...type.muted, textAlign: 'center', marginTop: spacing.xs + 2 },
  card: { ...card, marginTop: spacing.xxl },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  rowLabel: { flexShrink: 1 },
  value: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  first: { marginTop: spacing.xxl },
  second: { marginTop: spacing.md },
  footRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.lg,
  },
  foot: { flexShrink: 1, textAlign: 'center' },
});
