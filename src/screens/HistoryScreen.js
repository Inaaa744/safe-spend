// HistoryScreen.js — "Your records": every saved entry, filtered by type; press and hold to delete
import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, TextInput } from '../components/ScaledText';
import Screen from '../components/Screen';
import Segmented from '../components/Segmented';
import Tag from '../components/Tag';
import BottomTabs from '../components/BottomTabs';
import SourceIcon from '../components/SourceIcon';
import LoadError from '../components/LoadError';
import { colors, fontSizes, fontWeights, kinds, spacing, type, input } from '../theme';
import { getTransactions, deleteTransaction } from '../logic/storage';
import { formatRM } from '../logic/calculations';
import { useTextScale } from '../textSize';
import { formatDayTime } from '../utils/dates';
import { categoryLabel, entryLabel } from '../constants/categories';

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

// An icon for each filter, in the same order as content.filters
const filterIcons = ['list-outline', 'add-circle-outline', 'remove-circle-outline'];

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
  // The note the user typed for "Other", otherwise the category
  const labelOf = (entry) => entryLabel(entry, language);

  // Filter chips + search (matches the category, the "Other" note or the tag
  // as shown on screen, e.g. "fuel", "laundry" or "work" in EN, "minyak" or
  // "kerja" in BM)
  const search = query.trim().toLowerCase();
  const shown = (entries || []).filter((entry) => {
    if (filter === 1 && entry.type !== 'income') return false;
    if (filter === 2 && entry.type !== 'expense') return false;
    const text = [labelOf(entry), categoryLabel(entry.category, language), tagOf(entry)]
      .join(' ')
      .toLowerCase();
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
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={type.screenTitle} accessibilityRole="header">
          {t.title}
        </Text>
        <Text style={styles.sub}>{t.sub}</Text>

        <View style={[input.box, styles.search]}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={[input.text, styles.searchInput]}
            value={query}
            onChangeText={setQuery}
            placeholder={t.search}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t.search}
            returnKeyType="search"
          />
        </View>

        <Segmented
          style={styles.filters}
          options={t.filters.map((label, index) => ({
            key: index,
            label,
            icon: filterIcons[index],
          }))}
          value={filter}
          onChange={setFilter}
        />

        {failed && <LoadError language={language} onRetry={load} />}
        {!failed && entries !== null && shown.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={28} color={colors.textMuted} />
            <Text style={[type.muted, styles.emptyText]}>{t.empty}</Text>
          </View>
        )}
        {shown.length > 0 && (
          <View style={styles.hintRow}>
            <Ionicons name="hand-left-outline" size={14} color={colors.textMuted} />
            <Text style={[type.muted, styles.hint]}>{t.hint}</Text>
          </View>
        )}

        {shown.map((entry) => {
          const isIncome = entry.type === 'income';
          return (
            <Pressable
              key={entry.id}
              style={({ pressed }) => [styles.entry, pressed && styles.entryPressed]}
              android_ripple={{ color: colors.primarySoft }}
              onLongPress={() => confirmDelete(entry)}
              accessibilityHint={t.hint}
            >
              <SourceIcon name={entry.category} kind={isIncome ? 'income' : entry.kind} size={40} />
              <View style={[styles.entryText, { minWidth: 80 * scale }]}>
                <Text style={styles.entryTitle}>{labelOf(entry)}</Text>
                <Text style={type.muted}>{formatDayTime(entry.date, language)}</Text>
              </View>
              <Tag kind={isIncome ? 'income' : entry.kind} label={tagOf(entry)} />
              <Text style={[styles.amount, isIncome && styles.amountIncome]}>
                {isIncome ? '+ ' : '- '}
                {formatRM(entry.amount)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <BottomTabs language={language} active="history" onChange={onTab} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.screen, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  sub: { ...type.muted, marginTop: spacing.xxs },
  search: { marginTop: spacing.lg, gap: spacing.sm },
  searchInput: { paddingVertical: spacing.sm },
  filters: { marginTop: spacing.md },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxxl },
  emptyText: { textAlign: 'center' },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2, marginTop: spacing.md },
  hint: { flexShrink: 1 },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  entryPressed: { backgroundColor: colors.card },
  entryText: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  entryTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.semibold, color: colors.text },
  amount: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text, marginLeft: 'auto' },
  amountIncome: { color: kinds.income.text },
});
