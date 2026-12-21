import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Switch, Linking, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import { getSettings, saveSettings } from '../logic/storage';
import { formatRM, LOW_LIMIT } from '../logic/calculations';
import { askPermission, scheduleDailyReminder, cancelDailyReminder } from '../logic/notifications';

const content = {
  EN: {
    header: 'Settings',
    display: 'DISPLAY',
    textSize: 'Text size',
    sizes: ['Standard', 'Large', 'Extra large'],
    preview: 'safe to spend today',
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
    preview: 'selamat dibelanjakan hari ini',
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

  const segments = (items, selected, onSelect) => (
    <View style={styles.segments}>
      {items.map((label, index) => (
        <Pressable
          key={label}
          style={[styles.segment, selected === index && styles.primaryFill]}
          onPress={() => onSelect(index)}
          accessibilityRole="radio"
          accessibilityState={{ selected: selected === index }}
        >
          <Text style={[styles.segmentText, selected === index && styles.onPrimary]}>
            {selected === index ? '✓ ' : ''}
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  const toggle = (title, sub, value, setValue) => (
    <View style={styles.toggleRow}>
      <View style={styles.toggleText}>
        <Text style={styles.body}>{title}</Text>
        <Text style={styles.muted}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={setValue}
        trackColor={{ true: colors.primary }}
        accessibilityLabel={title}
      />
    </View>
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.headerText}>{t.header}</Text>
        <View style={styles.back} />
      </View>

      <Text style={styles.section}>{t.display}</Text>
      <Text style={styles.body}>{t.textSize}</Text>
      {segments(t.sizes, size, changeSize)}
      <View style={styles.preview}>
        <Text style={styles.previewBig}>RM 57.00</Text>
        <Text style={styles.muted}>{t.preview}</Text>
      </View>

      <View style={styles.langRow}>
        <Text style={styles.body}>{t.language}</Text>
        <View style={styles.langSwitch}>
          {[
            ['EN', 'English'],
            ['BM', 'Bahasa Melayu'],
          ].map(([code, label]) => (
            <Pressable
              key={code}
              style={[styles.langItem, language === code && styles.primaryFill]}
              onPress={() => setLanguage(code)}
            >
              <Text style={[styles.segmentText, language === code && styles.onPrimary]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.section}>{t.reminders}</Text>
      {toggle(t.daily, t.dailySub(t.times[hourIndex]), daily, changeDaily)}
      {daily && (
        <View style={styles.timeRow}>
          <Text style={styles.body}>{t.remindAt}</Text>
          {segments(t.times, hourIndex, changeHour)}
        </View>
      )}
      {toggle(t.low, t.lowSub, low, changeLow)}
      {blocked && (
        <View style={styles.blocked}>
          <Text style={styles.blockedText}>{t.blocked}</Text>
          <Pressable onPress={() => Linking.openSettings()} hitSlop={10} accessibilityRole="button">
            <Text style={styles.blockedLink}>{t.openSettings}</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.section}>{t.privacy}</Text>
      {/* Hidden for now – Future Work: app lock with PIN (needs a lock state)
      {toggle(t.lock, t.lockSub, lock, setLock)}
      */}
      {toggle(t.hide, t.hideSub, hide, changeHide)}

      {/* Hidden for now – Future Work: export records
      <View style={[styles.toggleRow, styles.disabled]}>
        <View style={styles.toggleText}>
          <Text style={styles.body}>{t.exportTitle}</Text>
          <Text style={styles.muted}>{t.exportSub}</Text>
        </View>
        <Text style={styles.soon}>{t.soon}</Text>
      </View>
      */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text },
  headerText: { flexShrink: 1, textAlign: 'center', fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  section: { fontSize: fontSizes.xs, fontWeight: '700', color: colors.textMuted, marginTop: 24, marginBottom: 10 },
  body: { fontSize: fontSizes.body, color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 2 },
  segments: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
  },
  segment: { flex: 1, paddingVertical: 11, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.text, textAlign: 'center' },
  primaryFill: { backgroundColor: colors.primary },
  onPrimary: { color: colors.onPrimary },
  preview: { backgroundColor: colors.card, borderRadius: 12, padding: 14, marginTop: 12 },
  previewBig: { fontSize: 28, fontWeight: 'bold', color: colors.text },
  langRow: { marginTop: 18 },
  langSwitch: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
  },
  langItem: { flex: 1, paddingVertical: 11, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  toggleText: { flex: 1 },
  timeRow: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  blocked: { marginTop: 12, gap: 8 },
  blockedText: { fontSize: fontSizes.small, color: colors.danger },
  blockedLink: {
    fontSize: fontSizes.small,
    fontWeight: '700',
    color: colors.danger,
    textDecorationLine: 'underline',
  },
  disabled: { opacity: 0.55 },
  soon: { fontSize: fontSizes.xs, fontWeight: '700', color: colors.textMuted },
});