import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes, status as statusColors, kinds } from '../theme';
import BottomTabs from '../components/BottomTabs';
import SourceIcon from '../components/SourceIcon';
import LoadError from '../components/LoadError';
import { getTransactions, loadSettings, getUnreadCount } from '../logic/storage';
import { getSafeToSpend, formatRM } from '../logic/calculations';
import { useTextScale } from '../textSize';
import { isToday, formatTime } from '../utils/dates';
import { categoryLabel } from '../categories';

const content = {
  EN: {
    hi: 'Hi,',
    hello: 'Hi!',
    today: 'Today',
    safe: 'SAFE TO SPEND TODAY',
    status: {
      onTrack: '✓ On track. Spend within this to stay safe.',
      runningLow: '! Running low. Spend carefully today.',
      overBudget: '✕ Over budget. Try not to spend more today.',
      noIncome: "Add today's income to see what's safe to spend.",
    },
    spentOf: 'spent of',
    planned: 'planned budget',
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
    addIncome: '+ Add income',
    addExpense: '- Add expense',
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
      onTrack: '✓ Atas landasan. Belanja dalam jumlah ini untuk kekal selamat.',
      runningLow: '! Hampir habis. Belanja dengan berhati-hati hari ini.',
      overBudget: '✕ Melebihi bajet. Cuba jangan belanja lagi hari ini.',
      noIncome: 'Tambah pendapatan hari ini untuk melihat jumlah selamat dibelanjakan.',
    },
    spentOf: 'dibelanjakan daripada',
    planned: 'bajet dirancang',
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
    addIncome: '+ Tambah pendapatan',
    addExpense: '- Tambah belanja',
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

// Blue for work, orange for personal, green for income (anything not
// marked work counts as personal, the same as calculations.js)
const tagColor = (kind) => {
  const k = kinds[kind] || kinds.personal;
  return { color: k.text, backgroundColor: k.background };
};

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
  const noIncome = !entries.some((entry) => entry.type === 'income');
  const status = summary && (noIncome ? 'noIncome' : summary.status);
  const over = status === 'overBudget';
  const show = (value) => (hidden ? HIDDEN : money(value));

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

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.topText}>
            <Text style={styles.hi}>{name ? `${t.hi} ${name}` : t.hello}</Text>
            <Text style={styles.muted}>{t.today}</Text>
          </View>
          <Pressable
            onPress={onNotifications}
            style={styles.bellButton}
            accessibilityRole="button"
            accessibilityLabel={t.bellLabel(unread)}
          >
            <Text style={styles.bell}>🔔</Text>
            {unread > 0 && <View style={styles.dot} />}
          </Pressable>
        </View>
        {failed && <LoadError language={language} onRetry={load} />}
        {!failed && summary && (
          <>
            <View style={styles.hero}>
              <Text style={styles.smallCaps}>{t.safe}</Text>
              {hidden ? (
                <Pressable
                  onPress={() => setHidden(false)}
                  accessibilityRole="button"
                  accessibilityLabel={t.hiddenLabel}
                >
                  <Text style={styles.big}>{HIDDEN}</Text>
                  <Text style={styles.muted}>👁 {t.tapToShow}</Text>
                </Pressable>
              ) : (
                <Text style={[styles.big, over && styles.danger]}>{money(summary.safeToSpend)}</Text>
              )}
              <Text
                style={[
                  styles.status,
                  status === 'noIncome' && styles.neutral,
                  { color: statusColors[status].text },
                ]}
              >
                {t.status[status]}
              </Text>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { backgroundColor: statusColors[status].fill },
                    { width: percent + '%' },
                  ]}
                />
              </View>
              <Text style={styles.muted}>
                {show(spent)} {t.spentOf} {show(budget)} {t.planned}
              </Text>
              <Pressable onPress={showHow}>
                <Text style={styles.how}>{t.how}</Text>
              </Pressable>
            </View>

            <View style={styles.stats}>
              {[
                [t.earned, summary.earned],
                [t.work, summary.workCosts],
                [t.personal, summary.personalSpent],
              ].map(([label, value]) => (
                <View key={label} style={styles.stat}>
                  <Text style={styles.statLabel}>{label}</Text>
                  <Text style={styles.statValue}>{show(value)}</Text>
                </View>
              ))}
            </View>
          </>
        )}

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

        {!failed && summary && entries.length === 0 && (
          <Text style={[styles.muted, styles.empty]}>{t.empty}</Text>
        )}

        {entries.map((entry) => {
          const isIncome = entry.type === 'income';
          return (
            <View key={entry.id} style={styles.entry}>
              <SourceIcon name={entry.category} size={36} />
              <View style={[styles.entryText, { minWidth: 80 * scale }]}>
                <Text style={styles.entryTitle}>{categoryLabel(entry.category, language)}</Text>
                <Text style={styles.muted}>{formatTime(entry.date)}</Text>
              </View>
              <Text style={[styles.tag, tagColor(isIncome ? 'income' : entry.kind)]}>
                {isIncome ? t.tags.income : t.tags[entry.kind]}
              </Text>
              <Text style={styles.amount}>
                {isIncome ? '+ ' : '- '}
                {hidden ? HIDDEN : formatRM(entry.amount)}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <BottomTabs language={language} active="home" onChange={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  topText: { flex: 1 },
  hi: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted },
  bellButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  bell: { fontSize: 22 },
  dot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.background,
  },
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
  danger: { color: colors.danger },
  neutral: { color: colors.textMuted, fontWeight: '400' },
  empty: { textAlign: 'center', marginTop: 16 },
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
  statLabel: { fontSize: fontSizes.xs, fontWeight: '700', color: colors.textMuted },
  statValue: { fontSize: fontSizes.body, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  button: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: { backgroundColor: colors.primary },
  buttonText: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, textAlign: 'center' },
  onPrimary: { color: colors.onPrimary },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 6,
  },
  listTitle: { flexShrink: 1, marginRight: 12, fontSize: fontSizes.body, fontWeight: 'bold', color: colors.text },
  link: { color: colors.primary, fontWeight: '700', fontSize: fontSizes.small },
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