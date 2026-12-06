import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import BottomTabs from '../components/BottomTabs';
import { sampleEntries } from '../sampleData';

const content = {
  EN: {
    title: 'Your records',
    sub: 'Review your income and expenses.',
    search: 'Search transactions',
    filters: ['All', 'Income', 'Expense'],
    empty: 'No transactions found.',
    tags: { work: 'WORK', personal: 'PERSONAL', income: 'INCOME' },
  },
  BM: {
    title: 'Rekod anda',
    sub: 'Semak pendapatan dan belanja anda.',
    search: 'Cari transaksi',
    filters: ['Semua', 'Pendapatan', 'Belanja'],
    empty: 'Tiada transaksi dijumpai.',
    tags: { work: 'KERJA', personal: 'PERIBADI', income: 'PENDAPATAN' },
  },
};

export default function HistoryScreen({ language, onTab }) {
  const t = content[language];
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState('');

  const shown = sampleEntries.filter((entry) => {
    if (filter === 1 && entry.type !== 'income') return false;
    if (filter === 2 && entry.type !== 'expense') return false;
    return entry.title.toLowerCase().includes(query.trim().toLowerCase());
  });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t.title}</Text>
        <Text style={styles.muted}>{t.sub}</Text>

        <TextInput
          style={styles.search}
          value={query}
          onChangeText={setQuery}
          placeholder={'🔍 ' + t.search}
          placeholderTextColor={colors.textMuted}
        />

        <View style={styles.chips}>
          {t.filters.map((label, index) => (
            <Pressable
              key={label}
              onPress={() => setFilter(index)}
              style={[styles.chip, filter === index && styles.primaryFill]}
            >
              <Text style={[styles.chipText, filter === index && styles.onPrimary]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {shown.length === 0 && <Text style={[styles.muted, styles.empty]}>{t.empty}</Text>}

        {shown.map((entry) => {
          const tag = entry.type === 'income' ? t.tags.income : t.tags[entry.kind];
          return (
            <View key={entry.id} style={styles.entry}>
              <View style={styles.icon}>
                <Text>{entry.type === 'income' ? '↓' : '↑'}</Text>
              </View>
              <View style={styles.entryText}>
                <Text style={styles.entryTitle}>{entry.title}</Text>
                <Text style={styles.muted}>{entry.sub}</Text>
              </View>
              <Text style={styles.tag}>{tag}</Text>
              <Text style={styles.amount}>
                {entry.type === 'income' ? '+ ' : '- '}RM {entry.amount.toFixed(2)}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <BottomTabs language={language} active="history" onChange={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 2 },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: fontSizes.body,
    color: colors.text,
    marginTop: 16,
  },
  chips: { flexDirection: 'row', gap: 8, marginTop: 12 },
  chip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: 9,
    alignItems: 'center',
  },
  chipText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.text },
  primaryFill: { backgroundColor: colors.primary, borderColor: colors.primary },
  onPrimary: { color: colors.onPrimary },
  empty: { textAlign: 'center', marginTop: 30 },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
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