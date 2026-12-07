import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import BottomTabs from '../components/BottomTabs';

// Angka contoh. Nanti kita ganti dengan logik Melvina (src/logic).
const sample = {
  name: 'Amir',
  safeToSpend: 57,
  spent: 18,
  budget: 75,
  earned: 120,
  work: 25,
  personal: 18,
  entries: [
    { id: '1', title: 'GrabFood', sub: '8:40 am', tag: 'income', amount: 80 },
    { id: '2', title: 'Fuel', sub: '10:30 am', tag: 'work', amount: -15 },
    { id: '3', title: 'Lunch', sub: '1:40 pm', tag: 'personal', amount: -12 },
  ],
};

const content = {
  EN: {
    hi: 'Hi,',
    today: 'Today',
    safe: 'SAFE TO SPEND TODAY',
    onTrack: 'On track. Spend within this to stay safe.',
    spentOf: 'spent of',
    planned: 'planned budget',
    how: 'How is this calculated?',
    earned: 'EARNED',
    work: 'WORK COSTS',
    personal: 'PERSONAL',
    addIncome: '+ Add income',
    addExpense: '- Add expense',
    entries: "Today's entries",
    seeAll: 'See all',
    tags: { income: 'INCOME', work: 'WORK', personal: 'PERSONAL' },
  },
  BM: {
    hi: 'Hai,',
    today: 'Hari ini',
    safe: 'SELAMAT DIBELANJAKAN HARI INI',
    onTrack: 'Atas landasan. Belanja dalam jumlah ini untuk kekal selamat.',
    spentOf: 'dibelanjakan daripada',
    planned: 'bajet dirancang',
    how: 'Bagaimana ini dikira?',
    earned: 'PENDAPATAN',
    work: 'KOS KERJA',
    personal: 'PERIBADI',
    addIncome: '+ Tambah pendapatan',
    addExpense: '- Tambah belanja',
    entries: 'Catatan hari ini',
    seeAll: 'Lihat semua',
    tags: { income: 'PENDAPATAN', work: 'KERJA', personal: 'PERIBADI' },
  },
};

const money = (value) => 'RM ' + Math.abs(value).toFixed(2);

export default function HomeScreen({ language, onTab, onAddIncome, onAddExpense }) {
  const t = content[language];
  const percent = Math.min(100, Math.round((sample.spent / sample.budget) * 100));

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.hi}>
              {t.hi} {sample.name}
            </Text>
            <Text style={styles.muted}>{t.today}</Text>
          </View>
          <Text style={styles.bell}>🔔</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.smallCaps}>{t.safe}</Text>
          <Text style={styles.big}>{money(sample.safeToSpend)}</Text>
          <Text style={styles.status}>✓ {t.onTrack}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: percent + '%' }]} />
          </View>
          <Text style={styles.muted}>
            {money(sample.spent)} {t.spentOf} {money(sample.budget)} {t.planned}
          </Text>
          <Text style={styles.how}>{t.how}</Text>
        </View>

        <View style={styles.stats}>
          {[
            [t.earned, sample.earned],
            [t.work, sample.work],
            [t.personal, sample.personal],
          ].map(([label, value]) => (
            <View key={label} style={styles.stat}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={styles.statValue}>{money(value)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable style={[styles.button, styles.primaryButton]} onPress={onAddIncome}>
            <Text style={[styles.buttonText, styles.onPrimary]}>{t.addIncome}</Text>
          </Pressable>
          <Pressable style={styles.button} onPress={onAddExpense}>
            <Text style={styles.buttonText}>{t.addExpense}</Text>
          </Pressable>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>{t.entries}</Text>
          <Pressable onPress={() => onTab('history')}>
            <Text style={styles.link}>{t.seeAll}</Text>
          </Pressable>
        </View>

        {sample.entries.map((entry) => (
          <View key={entry.id} style={styles.entry}>
            <View style={styles.entryIcon} />
            <View style={styles.entryText}>
              <Text style={styles.entryTitle}>{entry.title}</Text>
              <Text style={styles.muted}>{entry.sub}</Text>
            </View>
            <Text style={styles.tag}>{t.tags[entry.tag]}</Text>
            <Text style={styles.amount}>
              {entry.amount > 0 ? '+ ' : '- '}
              {money(entry.amount)}
            </Text>
          </View>
        ))}
      </ScrollView>

      <BottomTabs language={language} active="home" onChange={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hi: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted },
  bell: { fontSize: 22 },
  hero: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginTop: 18,
  },
  smallCaps: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  big: { fontSize: 40, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  status: { fontSize: fontSizes.body, color: colors.primary, fontWeight: '600', marginTop: 4 },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.background,
    marginTop: 14,
    marginBottom: 8,
    overflow: 'hidden',
  },
  fill: { height: 10, backgroundColor: colors.primary },
  how: {
    fontSize: fontSizes.small,
    color: colors.primary,
    fontWeight: '700',
    textDecorationLine: 'underline',
    marginTop: 12,
  },
  stats: { flexDirection: 'row', gap: 8, marginTop: 14 },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 10,
  },
  statLabel: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  statValue: { fontSize: fontSizes.body, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  button: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButton: { backgroundColor: colors.primary },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  onPrimary: { color: colors.onPrimary },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 6,
  },
  listTitle: { fontSize: fontSizes.body, fontWeight: 'bold', color: colors.text },
  link: { color: colors.primary, fontWeight: '700', fontSize: fontSizes.small },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
  },
  entryIcon: { width: 36, height: 36, borderRadius: 8, backgroundColor: colors.card },
  entryText: { flex: 1 },
  entryTitle: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  tag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.card,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 6,
    overflow: 'hidden',
  },
  amount: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text },
});