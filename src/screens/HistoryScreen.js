import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import { Text, TextInput } from '../components/ScaledText';
import { colors, fontSizes, kinds } from '../theme';
import BottomTabs from '../components/BottomTabs';
import SourceIcon from '../components/SourceIcon';
import LoadError from '../components/LoadError';
import { getTransactions, deleteTransaction } from '../logic/storage';
import { formatRM } from '../logic/calculations';
import { useTextScale } from '../textSize';
import { formatDayTime } from '../utils/dates';
import { categoryLabel } from '../categories';

const content = {
  EN: {
    title: 'Your records',
    sub: 'Review your income and expenses.',
    search: 'Search transactions',
    filters: ['All', 'Income', 'Expense'],
    empty: 'No transactions found.',
    hint: 'Press and hold an entry to delete it.',
    deleteTitle: 'Delete this entry?',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteFailed: "Couldn't delete this entry",
    tryAgain: 'Check your internet and try again.',
    tags: { work: 'WORK', personal: 'PERSONAL', income: 'INCOME' },
  },
  BM: {
    title: 'Rekod anda',
    sub: 'Semak pendapatan dan belanja anda.',
    search: 'Cari transaksi',
    filters: ['Semua', 'Pendapatan', 'Belanja'],
    empty: 'Tiada transaksi dijumpai.',
    hint: 'Tekan dan tahan catatan untuk memadamnya.',
    deleteTitle: 'Padam catatan ini?',
    cancel: 'Batal',
    delete: 'Padam',
    deleteFailed: 'Tidak dapat memadam catatan ini',
    tryAgain: 'Semak sambungan internet anda dan cuba lagi.',
    tags: { work: 'KERJA', personal: 'PERIBADI', income: 'PENDAPATAN' },
  },
};

// Blue for work, orange for personal, green for income (anything not
// marked work counts as personal, the same as calculations.js)
const tagColor = (entry) => {
  const k = entry.type === 'income' ? kinds.income : kinds[entry.kind] || kinds.personal;
  return { color: k.text, backgroundColor: k.background };
};

export default function HistoryScreen({ language, onTab }) {
  const t = content[language];
  const scale = useTextScale();
  const [entries, setEntries] = useState(null); // null = still loading
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState('');
  const [failed, setFailed] = useState(false); // true when the list could not be loaded

  const load = () =>
    getTransactions()
      .then((list) => {
        setEntries(list);
        setFailed(false);
      })
      .catch((error) => {
        console.log('History load error:', error);
        setFailed(true);
      });

  // Runs every time History is opened
  useEffect(() => {
    load();
  }, []);

  const tagOf = (entry) => (entry.type === 'income' ? t.tags.income : t.tags[entry.kind]);
  const labelOf = (entry) => categoryLabel(entry.category, language);

  // Filter chips + search (matches the category or the tag as shown on
  // screen, e.g. "fuel" or "work" in EN, "minyak" or "kerja" in BM)
  const search = query.trim().toLowerCase();
  const shown = (entries || []).filter((entry) => {
    if (filter === 1 && entry.type !== 'income') return false;
    if (filter === 2 && entry.type !== 'expense') return false;
    const text = (labelOf(entry) + ' ' + tagOf(entry)).toLowerCase();
    return text.includes(search);
  });

  const confirmDelete = (entry) => {
    Alert.alert(t.deleteTitle, `${labelOf(entry)} · ${formatRM(entry.amount)}`, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTransaction(entry.id);
          } catch (error) {
            console.log('deleteTransaction error:', error);
            Alert.alert(t.deleteFailed, t.tryAgain, [{ text: 'OK' }], { cancelable: true });
            return;
          }
          load();
        },
      },
    ], { cancelable: true });
  };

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

        {failed && <LoadError language={language} onRetry={load} />}
        {!failed && entries !== null && shown.length === 0 && (
          <Text style={[styles.muted, styles.empty]}>{t.empty}</Text>
        )}
        {shown.length > 0 && <Text style={[styles.muted, styles.hint]}>{t.hint}</Text>}

        {shown.map((entry) => (
          <Pressable key={entry.id} style={styles.entry} onLongPress={() => confirmDelete(entry)}>
            <SourceIcon name={entry.category} size={36} />
            <View style={[styles.entryText, { minWidth: 80 * scale }]}>
              <Text style={styles.entryTitle}>{labelOf(entry)}</Text>
              <Text style={styles.muted}>{formatDayTime(entry.date, language)}</Text>
            </View>
            <Text style={[styles.tag, tagColor(entry)]}>{tagOf(entry)}</Text>
            <Text style={styles.amount}>
              {entry.type === 'income' ? '+ ' : '- '}
              {formatRM(entry.amount)}
            </Text>
          </Pressable>
        ))}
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
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.text, textAlign: 'center' },
  primaryFill: { backgroundColor: colors.primary, borderColor: colors.primary },
  onPrimary: { color: colors.onPrimary },
  empty: { textAlign: 'center', marginTop: 30 },
  hint: { marginTop: 12 },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
    flexWrap: 'wrap',
  },
  entryText: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  entryTitle: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  tag: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.card,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 6,
    overflow: 'hidden',
  },
  amount: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text, marginLeft: 'auto' },
});