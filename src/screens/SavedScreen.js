import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';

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
    foot: 'Records stay on your phone.',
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
    foot: 'Rekod kekal dalam telefon anda.',
  },
};

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatTime(date) {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${date.getDate()} ${months[date.getMonth()]}, ${hour12}:${minutes} ${suffix}`;
}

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
    [t.amount, 'RM ' + entry.amount.toFixed(2)],
    [t.category, entry.category],
    [t.when, formatTime(entry.time)],
  ];

  return (
    <View style={styles.screen}>
      <View style={styles.check}>
        <Text style={styles.checkText}>✓</Text>
      </View>
      <Text style={styles.title}>{t.title}</Text>
      <Text style={styles.muted}>{t.sub}</Text>

      <View style={styles.card}>
        <Text style={styles.smallCaps}>{t.details}</Text>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.muted}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>

      <Pressable style={[styles.button, styles.primaryButton]} onPress={onDashboard}>
        <Text style={[styles.buttonText, styles.onPrimary]}>{t.back}</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={onHistory}>
        <Text style={styles.buttonText}>{t.history}</Text>
      </Pressable>
      <Text style={[styles.muted, styles.foot]}>{t.foot}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24, paddingTop: 110 },
  check: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { fontSize: 36, color: colors.onPrimary, fontWeight: 'bold' },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text, textAlign: 'center', marginTop: 18 },
  muted: { fontSize: fontSizes.small, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, marginTop: 24 },
  smallCaps: { fontSize: 11, fontWeight: '700', color: colors.textMuted, textAlign: 'left' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  value: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text },
  button: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryButton: { backgroundColor: colors.primary, marginTop: 28 },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  onPrimary: { color: colors.onPrimary },
  foot: { marginTop: 16 },
});