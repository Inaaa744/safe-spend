import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Switch, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import { getSettings, saveSettings } from '../logic/storage';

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
    dailySub: 'Every day at 9:00 pm',
    low: 'Low Safe-to-Spend alert',
    lowSub: 'When it drops below RM 15.00',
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
    dailySub: 'Setiap hari pada 9:00 malam',
    low: 'Amaran Selamat Dibelanjakan rendah',
    lowSub: 'Apabila jatuh di bawah RM 15.00',
    privacy: 'PRIVASI & KESELAMATAN',
    lock: 'Kunci app dengan PIN',
    lockSub: 'Minta PIN setiap kali anda buka app',
    hide: 'Sorok jumlah di Utama',
    hideSub: 'Tunjuk •••• sehingga anda tekan untuk lihat',
    exportTitle: 'Eksport rekod saya',
    exportSub: 'Akan datang dalam versi akan datang',
    soon: 'Tak lama lagi',
  },
};

// The names storage.js uses for each text size, in the same order as the buttons
const sizeNames = ['standard', 'large', 'extraLarge'];

export default function SettingsScreen({ language, setLanguage, textSize, setTextSize, onBack }) {
  const t = content[language];
  // App.js loads, saves and applies the text size to every screen
  const size = Math.max(0, sizeNames.indexOf(textSize));
  const changeSize = (index) => setTextSize(sizeNames[index]);
  const [daily, setDaily] = useState(true);
  const [low, setLow] = useState(true);
  const [lock, setLock] = useState(true);
  const [hide, setHide] = useState(false);

  // Show the switches as this user last saved them
  useEffect(() => {
    getSettings().then((saved) => setHide(saved.hideAmounts));
  }, []);

  const changeHide = (value) => {
    setHide(value);
    saveSettings({ hideAmounts: value }).catch((error) => console.log('saveSettings error:', error));
  };

  const segments = (items, selected, onSelect) => (
    <View style={styles.segments}>
      {items.map((label, index) => (
        <Pressable
          key={label}
          style={[styles.segment, selected === index && styles.primaryFill]}
          onPress={() => onSelect(index)}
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
      {toggle(t.daily, t.dailySub, daily, setDaily)}
      {toggle(t.low, t.lowSub, low, setLow)}

      <Text style={styles.section}>{t.privacy}</Text>
      {toggle(t.lock, t.lockSub, lock, setLock)}
      {toggle(t.hide, t.hideSub, hide, changeHide)}

      <View style={[styles.toggleRow, styles.disabled]}>
        <View style={styles.toggleText}>
          <Text style={styles.body}>{t.exportTitle}</Text>
          <Text style={styles.muted}>{t.exportSub}</Text>
        </View>
        <Text style={styles.soon}>{t.soon}</Text>
      </View>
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
  section: { fontSize: 11, fontWeight: '700', color: colors.textMuted, marginTop: 24, marginBottom: 10 },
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
  disabled: { opacity: 0.55 },
  soon: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
});