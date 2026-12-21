// HomeScreen.js — the dashboard: today's Safe to Spend, today's totals and today's entries
import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from '../components/ScaledText';
import Screen from '../components/Screen';
import Button from '../components/Button';
import IconButton from '../components/IconButton';
import Tag from '../components/Tag';
import BottomTabs from '../components/BottomTabs';
import SourceIcon from '../components/SourceIcon';
import Amount from '../components/Amount';
import LoadError from '../components/LoadError';
import {
  colors,
  fontSizes,
  fontWeights,
  radius,
  spacing,
  touch,
  type,
  card,
  kinds,
  status as statusColors,
} from '../theme';
import { getTransactions, loadSettings, getUnreadCount } from '../logic/storage';
import { getSafeToSpend, formatRM } from '../logic/calculations';
import { useTextScale } from '../textSize';
import { isToday, formatTime } from '../utils/dates';
import { entryLabel } from '../constants/categories';

const content = {
  EN: {
    hi: 'Hi,',
    hello: 'Hi!',
    today: 'Today',
    safe: 'SAFE TO SPEND TODAY',
    status: {
      onTrack: 'On track. Spend within this to stay safe.',
      runningLow: 'Running low. Spend carefully today.',
      overBudget: 'Over budget. Try not to spend more today.',
      noIncome: "Add today's income to see what's safe to spend.",
    },
    spentOf: 'spent of',
    planned: 'planned budget',
    noBudget: 'No personal budget left today',
    how: 'How is this calculated?',
    howLines: [
      'Earned today',
      '− Work costs',
      '= Kept from work',
      '− Set aside for bills',
      '= Personal budget',
      '− Personal spending',
      '= Safe to spend',
    ],
    earned: 'EARNED',
    work: 'WORK COSTS',
    personal: 'PERSONAL',
    addIncome: 'Add income',
    addExpense: 'Add expense',
    entries: "Today's entries",
    seeAll: 'See all',
    bellLabel: (unread) =>
      unread === 0
        ? 'Notifications, none unread'
        : `Notifications, ${unread} unread`,
    hiddenLabel: 'Amounts hidden, tap to show',
    tapToShow: 'Tap the amount to show',
    empty: 'No entries yet today. Add your first one above.',
    tags: { income: 'INCOME', work: 'WORK', personal: 'PERSONAL' },
  },
  BM: {
    hi: 'Hai,',
    hello: 'Hai!',
    today: 'Hari ini',
    safe: 'SELAMAT DIBELANJAKAN HARI INI',
    status: {
      onTrack: 'Atas landasan. Belanja dalam jumlah ini untuk kekal selamat.',
      runningLow: 'Hampir habis. Belanja dengan berhati-hati hari ini.',
      overBudget: 'Melebihi bajet. Cuba jangan belanja lagi hari ini.',
      noIncome: 'Tambah pendapatan hari ini untuk melihat jumlah selamat dibelanjakan.',
    },
    spentOf: 'dibelanjakan daripada',
    planned: 'bajet dirancang',
    noBudget: 'Tiada bajet peribadi lagi hari ini',
    how: 'Bagaimana ini dikira?',
    howLines: [
      'Pendapatan hari ini',
      '− Kos kerja',
      '= Baki dari kerja',
      '− Diketepikan untuk bil',
      '= Bajet peribadi',
      '− Belanja peribadi',
      '= Selamat dibelanjakan',
    ],
    earned: 'PENDAPATAN',
    work: 'KOS KERJA',
    personal: 'PERIBADI',
    addIncome: 'Tambah pendapatan',
    addExpense: 'Tambah belanja',
    entries: 'Catatan hari ini',
    bellLabel: (unread) =>
      unread === 0
        ? 'Notifikasi, tiada yang belum dibaca'
        : `Notifikasi, ${unread} belum dibaca`,
    hiddenLabel: 'Jumlah disembunyikan, tekan untuk lihat',
    tapToShow: 'Tekan jumlah untuk lihat',
    seeAll: 'Lihat semua',
    empty: 'Belum ada catatan hari ini. Tambah yang pertama di atas.',
    tags: { income: 'PENDAPATAN', work: 'KERJA', personal: 'PERIBADI' },
  },
};

// formatRM, but shows "- RM 5.00" instead of "RM -5.00"
const money = (value) => (value < 0 ? '- ' + formatRM(-value) : formatRM(value));

// Shown instead of an amount when "Hide amounts on Home" is on
const HIDDEN = 'RM ••••';

export default function HomeScreen({
  language,
  onTab,
  onAddIncome,
  onAddExpense,
  onNotifications,
  notificationsVersion,
}) {
  const t = content[language];
  const scale = useTextScale();
  const [summary, setSummary] = useState(null);
  const [entries, setEntries] = useState([]);
  const [name, setName] = useState('');
  // true while amounts are hidden. Tapping the big amount shows them until the
  // user leaves Home; Home opens fresh next time, so they are hidden again.
  const [hidden, setHidden] = useState(false);
  const [unread, setUnread] = useState(0);
  const [failed, setFailed] = useState(false); // true when the data could not be loaded

  const load = () =>
    Promise.all([getSafeToSpend(), getTransactions(), loadSettings()])
      .then(([todaySummary, list, settings]) => {
        setSummary(todaySummary);
        setEntries(list.filter((entry) => isToday(entry.date)));
        setName(settings.name || '');
        setHidden(settings.hideAmounts);
        setFailed(false);
      })
      .catch((error) => {
        console.log('Home load error:', error);
        setFailed(true);
      });

  // Screens are opened fresh each time in App.js, so this runs every time Home is shown
  useEffect(() => {
    load();
  }, []);

  // Unread count for the bell. App.js changes notificationsVersion when it
  // adds an item while Home is open, so the red dot shows up right away.
  useEffect(() => {
    getUnreadCount().then(setUnread);
  }, [notificationsVersion]);

  const spent = summary ? summary.personalSpent : 0;
  const budget = summary ? summary.personalBudget : 0;
  let percent = spent > 0 ? 100 : 0;
  if (budget > 0) percent = Math.min(100, Math.round((spent / budget) * 100));
  // Before the first income of the day, Safe to Spend is only bills and
  // spending, so it is not a warning yet: show a neutral grey hint instead
  const noIncome = !(summary && summary.hasIncome);
  const status = summary && (noIncome ? 'noIncome' : summary.status);
  const show = (value) => (hidden ? HIDDEN : money(value));
  const look = status ? statusColors[status] : statusColors.noIncome;

  const showHow = () => {
    const values = [
      summary.earned,
      summary.workCosts,
      summary.keptFromWork,
      summary.billsSetAside,
      summary.personalBudget,
      summary.personalSpent,
      summary.safeToSpend,
    ];
    const lines = t.howLines.map((label, index) => `${label}: ${show(values[index])}`);
    Alert.alert(t.how, lines.join('\n'), undefined, { cancelable: true });
  };

  // Today's totals under the big card, each with its own icon
  const stats = summary
    ? [
        [t.earned, summary.earned, kinds.income],
        [t.work, summary.workCosts, kinds.work],
        [t.personal, summary.personalSpent, kinds.personal],
      ]
    : [];

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.topText}>
            <Text style={styles.hi} accessibilityRole="header">
              {name ? `${t.hi} ${name}` : t.hello}
            </Text>
            <Text style={type.muted}>{t.today}</Text>
          </View>
          <IconButton
            icon={unread > 0 ? 'notifications' : 'notifications-outline'}
            onPress={onNotifications}
            accessibilityLabel={t.bellLabel(unread)}
            dot={unread > 0}
            style={styles.bell}
          />
        </View>

        {failed && <LoadError language={language} onRetry={load} />}
        {!failed && summary && (
          <>
            <View style={styles.hero}>
              <Text style={type.caps}>{t.safe}</Text>
              {hidden ? (
                <Pressable
                  onPress={() => setHidden(false)}
                  accessibilityRole="button"
                  accessibilityLabel={t.hiddenLabel}
                  style={styles.hiddenBox}
                >
                  <Text style={styles.big}>{HIDDEN}</Text>
                  <View style={styles.inline}>
                    <Ionicons name="eye-outline" size={16} color={colors.textMuted} />
                    <Text style={type.muted}>{t.tapToShow}</Text>
                  </View>
                </Pressable>
              ) : (
                <Amount
                  value={summary.safeToSpend}
                  style={styles.big}
                  iconSize={24}
                  neutral={noIncome}
                />
              )}

              <View style={[styles.status, { backgroundColor: look.background }]}>
                <Ionicons name={look.icon} size={18} color={look.text} style={styles.statusIcon} />
                <Text style={[styles.statusText, { color: look.text }]}>{t.status[status]}</Text>
              </View>

              <View style={styles.track}>
                <View
                  style={[styles.fill, { backgroundColor: look.fill, width: percent + '%' }]}
                />
              </View>
              <Text style={type.muted}>
                {budget < 0 ? t.noBudget : `${show(spent)} ${t.spentOf} ${show(budget)} ${t.planned}`}
              </Text>
              <Pressable onPress={showHow} style={styles.howButton} accessibilityRole="button">
                <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
                <Text style={styles.how}>{t.how}</Text>
              </Pressable>
            </View>

            <View style={styles.stats}>
              {stats.map(([label, value, kind]) => (
                <View key={label} style={styles.stat}>
                  <View style={[styles.statIcon, { backgroundColor: kind.background }]}>
                    <Ionicons name={kind.icon} size={14} color={kind.text} />
                  </View>
                  <Text style={styles.statLabel}>{label}</Text>
                  <Text style={styles.statValue}>{show(value)}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View style={styles.actions}>
          <Button
            title={t.addIncome}
            icon="add-circle-outline"
            onPress={onAddIncome}
            style={styles.action}
          />
          <Button
            title={t.addExpense}
            icon="remove-circle-outline"
            variant="outline"
            onPress={onAddExpense}
            style={styles.action}
          />
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle} accessibilityRole="header">
            {t.entries}
          </Text>
          <Pressable
            onPress={() => onTab('history')}
            style={styles.seeAll}
            accessibilityRole="link"
          >
            <Text style={type.link}>{t.seeAll}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.primary} />
          </Pressable>
        </View>

        {!failed && summary && entries.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={28} color={colors.textMuted} />
            <Text style={[type.muted, styles.emptyText]}>{t.empty}</Text>
          </View>
        )}

        {entries.map((entry) => {
          const isIncome = entry.type === 'income';
          return (
            <View key={entry.id} style={styles.entry}>
              <SourceIcon name={entry.category} kind={isIncome ? 'income' : entry.kind} size={40} />
              <View style={[styles.entryText, { minWidth: 80 * scale }]}>
                <Text style={styles.entryTitle}>{entryLabel(entry, language)}</Text>
                <Text style={type.muted}>{formatTime(entry.date)}</Text>
              </View>
              <Tag
                kind={isIncome ? 'income' : entry.kind}
                label={isIncome ? t.tags.income : t.tags[entry.kind]}
              />
              <Text style={[styles.amount, isIncome && styles.amountIncome]}>
                {isIncome ? '+ ' : '- '}
                {hidden ? HIDDEN : formatRM(entry.amount)}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <BottomTabs language={language} active="home" onChange={onTab} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  topText: { flex: 1 },
  hi: { ...type.screenTitle },
  bell: { marginRight: -spacing.sm },
  hero: { ...card, padding: spacing.xl, marginTop: spacing.lg },
  hiddenBox: { minHeight: touch.min },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  big: {
    fontSize: fontSizes.display,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginTop: spacing.xs,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  statusIcon: { marginTop: 1 },
  statusText: { flex: 1, fontSize: fontSizes.sm, fontWeight: fontWeights.semibold },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.pill },
  howButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs + 2,
    minHeight: touch.min,
    marginTop: spacing.xs,
  },
  how: { ...type.link, textDecorationLine: 'underline' },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  statIcon: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: { ...type.caps },
  statValue: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  action: { flex: 1 },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xxl,
    marginBottom: spacing.xs,
  },
  listTitle: { ...type.sectionTitle, flexShrink: 1, marginRight: spacing.md },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, minHeight: touch.min },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  emptyText: { textAlign: 'center' },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  entryText: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  entryTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.semibold, color: colors.text },
  amount: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text, marginLeft: 'auto' },
  amountIncome: { color: kinds.income.text },
});
