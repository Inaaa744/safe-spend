// SettingsScreen.js — text size, language, reminders and privacy settings
import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Switch, Linking, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from '../components/ScaledText';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Segmented from '../components/Segmented';
import { features } from '../features';
import { colors, fontSizes, fontWeights, radius, spacing, touch, type, card } from '../theme';
import { getSettings, saveSettings } from '../logic/storage';
import { formatRM, LOW_LIMIT } from '../logic/calculations';
import { askPermission, scheduleDailyReminder, cancelDailyReminder } from '../logic/notifications';

const content = {
  EN: {
    header: 'Settings',
    display: 'DISPLAY',
    textSize: 'Text size',
    sizes: ['Standard', 'Large', 'Extra large'],
    preview: 'This is how text will look.',
    language: 'Language',
    reminders: 'REMINDERS',
    daily: 'Daily reminder to log',
    dailySub: (time) => `Every day at ${time}`,
    remindAt: 'Remind me at',
    times: ['8:00 pm', '9:00 pm', '10:00 pm'],
    low: 'Low Safe-to-Spend alert',
    lowSub: `When it drops below ${formatRM(LOW_LIMIT)}`,
    blocked:
      "Notifications are turned off for Safe Spend. To allow them, open your phone's Settings, find Safe Spend (under Apps on Android), tap Notifications and turn them on. Then turn this switch on again.",
    openSettings: 'Open phone settings',
    privacy: 'PRIVACY & SECURITY',
    lock: 'Lock app with PIN',
    lockSub: 'Ask for your PIN each time you open it',
    hide: 'Hide amounts on Home',
    hideSub: 'Show •••• until you tap to reveal',
    exportTitle: 'Export my records',
    exportSub: 'Coming in a future version',
    soon: 'Soon',
  },
  BM: {
    header: 'Tetapan',
    display: 'PAPARAN',
    textSize: 'Saiz teks',
    sizes: ['Biasa', 'Besar', 'Sangat besar'],
    preview: 'Beginilah rupa teks anda.',
    language: 'Bahasa',
    reminders: 'PERINGATAN',
    daily: 'Peringatan harian untuk rekod',
    dailySub: (time) => `Setiap hari pada ${time}`,
    remindAt: 'Ingatkan saya pada',
    times: ['8:00 malam', '9:00 malam', '10:00 malam'],
    low: 'Amaran Selamat Dibelanjakan rendah',
    lowSub: `Apabila jatuh di bawah ${formatRM(LOW_LIMIT)}`,
    blocked:
      'Notifikasi dimatikan untuk Safe Spend. Untuk membenarkannya, buka Tetapan telefon anda, cari Safe Spend (di bawah Apl pada Android), tekan Notifikasi dan hidupkan. Kemudian hidupkan suis ini sekali lagi.',
    openSettings: 'Buka tetapan telefon',
    privacy: 'PRIVASI & KESELAMATAN',
    lock: 'Kunci aplikasi dengan PIN',
    lockSub: 'Minta PIN setiap kali anda buka aplikasi',
    hide: 'Sembunyikan jumlah di Utama',
    hideSub: 'Tunjuk •••• sehingga anda tekan untuk lihat',
    exportTitle: 'Eksport rekod saya',
    exportSub: 'Tersedia dalam versi seterusnya',
    soon: 'Akan datang',
  },
};

// The names storage.js uses for each text size, in the same order as the buttons
const sizeNames = ['standard', 'large', 'extraLarge'];

// Reminder hours (24-hour clock), in the same order as the time buttons
const reminderHours = [20, 21, 22];

const save = (changes) =>
  saveSettings(changes).catch((error) => console.log('saveSettings error:', error));
const logError = (error) => console.log('notifications error:', error);

export default function SettingsScreen({ language, setLanguage, textSize, setTextSize, onBack }) {
  const t = content[language];
  // App.js loads, saves and applies the text size to every screen
  const size = Math.max(0, sizeNames.indexOf(textSize));
  const changeSize = (index) => setTextSize(sizeNames[index]);
  const [daily, setDaily] = useState(false);
  const [hour, setHour] = useState(21);
  const [low, setLow] = useState(false);
  const [hide, setHide] = useState(false);
  const [lock, setLock] = useState(false); // only used when features.appLock is on
  // true after the phone said no to notifications: shows how to allow them
  const [blocked, setBlocked] = useState(false);

  // Show the switches as this user last saved them
  useEffect(() => {
    getSettings().then((saved) => {
      setDaily(saved.dailyReminder);
      setHour(saved.reminderHour);
      setLow(saved.lowAlert);
      setHide(saved.hideAmounts);
    });
  }, []);

  // Turning on a notification switch first asks the phone for permission.
  // Not allowed: the switch goes back off and the red message explains why.
  const turnOn = async (setValue, onAllowed) => {
    setValue(true);
    const allowed = await askPermission().catch((error) => {
      logError(error);
      return false;
    });
    if (!allowed) {
      setValue(false);
      setBlocked(true);
      return;
    }
    setBlocked(false);
    onAllowed();
  };

  const changeDaily = (value) => {
    if (!value) {
      setDaily(false);
      save({ dailyReminder: false });
      cancelDailyReminder().catch(logError);
      return;
    }
    turnOn(setDaily, () => {
      save({ dailyReminder: true });
      scheduleDailyReminder(hour, language).catch(logError);
    });
  };

  const changeHour = (index) => {
    const newHour = reminderHours[index];
    setHour(newHour);
    save({ reminderHour: newHour });
    scheduleDailyReminder(newHour, language).catch(logError);
  };

  const changeLow = (value) => {
    if (!value) {
      setLow(false);
      save({ lowAlert: false });
      return;
    }
    turnOn(setLow, () => save({ lowAlert: true }));
  };

  const changeHide = (value) => {
    setHide(value);
    save({ hideAmounts: value });
  };

  const hourIndex = Math.max(0, reminderHours.indexOf(hour));

  // Buttons where one is chosen; items are labels, selected is an index
  const segments = (items, selected, onSelect) => (
    <Segmented
      style={styles.segments}
      options={items.map((label, index) => ({ key: index, label }))}
      value={selected}
      onChange={onSelect}
    />
  );

  const toggle = (icon, title, sub, value, setValue, last = false) => (
    <View style={[styles.toggleRow, last && styles.lastRow]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.toggleText}>
        <Text style={type.body}>{title}</Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={setValue}
        trackColor={{ true: colors.primary, false: colors.borderStrong }}
        thumbColor={colors.background}
        ios_backgroundColor={colors.borderStrong}
        accessibilityLabel={title}
        accessibilityHint={sub}
      />
    </View>
  );

  return (
    <Screen>
      <ScreenHeader language={language} title={t.header} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.section} accessibilityRole="header">
          {t.display}
        </Text>
        <View style={styles.group}>
          <Text style={type.body}>{t.textSize}</Text>
          {segments(t.sizes, size, changeSize)}
          <View style={styles.preview} accessibilityLiveRegion="polite">
            <Ionicons name="text" size={20} color={colors.primary} />
            <Text style={styles.previewText}>{t.preview}</Text>
          </View>

          <Text style={[type.body, styles.languageLabel]}>{t.language}</Text>
          <Segmented
            style={styles.segments}
            options={[
              { key: 'EN', label: 'English' },
              { key: 'BM', label: 'Bahasa Melayu' },
            ]}
            value={language}
            onChange={setLanguage}
          />
        </View>

        <Text style={styles.section} accessibilityRole="header">
          {t.reminders}
        </Text>
        <View style={styles.group}>
          {toggle('alarm-outline', t.daily, t.dailySub(t.times[hourIndex]), daily, changeDaily)}
          {daily && (
            <View style={styles.timeRow}>
              <Text style={type.body}>{t.remindAt}</Text>
              {segments(t.times, hourIndex, changeHour)}
            </View>
          )}
          {toggle('trending-down-outline', t.low, t.lowSub, low, changeLow, true)}
        </View>
        {blocked && (
          <View style={styles.blocked} accessibilityLiveRegion="polite">
            <View style={styles.blockedTop}>
              <Ionicons name="notifications-off-outline" size={20} color={colors.dangerText} />
              <Text style={styles.blockedText}>{t.blocked}</Text>
            </View>
            <Pressable
              onPress={() => Linking.openSettings()}
              style={styles.blockedLink}
              accessibilityRole="button"
            >
              <Ionicons name="open-outline" size={16} color={colors.dangerText} />
              <Text style={styles.blockedLinkText}>{t.openSettings}</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.section} accessibilityRole="header">
          {t.privacy}
        </Text>
        <View style={styles.group}>
          {features.appLock && toggle('lock-closed-outline', t.lock, t.lockSub, lock, setLock)}
          {toggle('eye-off-outline', t.hide, t.hideSub, hide, changeHide, true)}

          {features.exportRecords && (
            <View style={[styles.toggleRow, styles.disabled]}>
              <View style={styles.toggleText}>
                <Text style={type.body}>{t.exportTitle}</Text>
                <Text style={styles.sub}>{t.exportSub}</Text>
              </View>
              <Text style={styles.soon}>{t.soon}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxxl },
  section: { ...type.caps, marginTop: spacing.xxl, marginBottom: spacing.sm },
  group: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sub: { ...type.muted, marginTop: spacing.xxs },
  segments: { marginTop: spacing.sm },
  preview: {
    ...card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  previewText: { ...type.body, flex: 1 },
  languageLabel: { marginTop: spacing.xl },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  lastRow: { borderBottomWidth: 0 },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: { flex: 1 },
  timeRow: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  blocked: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  blockedTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  blockedText: { flex: 1, fontSize: fontSizes.sm, color: colors.dangerText },
  blockedLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs + 2,
    minHeight: touch.min,
  },
  blockedLinkText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.dangerText,
    textDecorationLine: 'underline',
  },
  disabled: { opacity: 0.55 },
  soon: { ...type.caps },
});
