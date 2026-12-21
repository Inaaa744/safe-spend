import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/ScaledText';
import { colors, fontSizes } from '../theme';
import { getNotifications, markAllNotificationsRead } from '../logic/storage';
import { formatDayTime } from '../utils/dates';

const content = {
  EN: {
    header: 'Notifications',
    settings: 'Notification settings',
    empty: 'No notifications yet.',
    new: 'NEW',
    back: 'Back',
  },
  BM: {
    header: 'Notifikasi',
    settings: 'Tetapan notifikasi',
    empty: 'Belum ada notifikasi.',
    new: 'BARU',
    back: 'Kembali',
  },
};

const icons = { low: '⚠️', reminder: '🔔' };

export default function NotificationsScreen({ language, onBack, onSettings }) {
  const t = content[language];
  const [items, setItems] = useState(null); // null = still loading

  // Runs every time the list is opened: show the items, then mark them read.
  // Items that were unread keep their "NEW" look until the screen is left.
  useEffect(() => {
    getNotifications().then((list) => {
      setItems(list);
      if (list.some((item) => !item.read)) {
        markAllNotificationsRead().catch((error) =>
          console.log('markAllNotificationsRead error:', error)
        );
      }
    });
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel={t.back}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.headerText}>{t.header}</Text>
        <View style={styles.back} />
      </View>

      <Pressable
        onPress={onSettings}
        style={styles.settingsLink}
        hitSlop={10}
        accessibilityRole="button"
      >
        <Text style={styles.link}>⚙ {t.settings}</Text>
      </Pressable>

      {items && items.length === 0 && <Text style={styles.empty}>{t.empty}</Text>}

      {(items || []).map((item) => (
        <View key={item.id} style={[styles.item, !item.read && styles.unread]}>
          <Text style={styles.icon}>{icons[item.type] || '🔔'}</Text>
          <View style={styles.itemText}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{item.title}</Text>
              {!item.read && <Text style={styles.newTag}>{t.new}</Text>}
            </View>
            <Text style={styles.message}>{item.message}</Text>
            <Text style={styles.muted}>{formatDayTime(item.date, language)}</Text>
          </View>
        </View>
      ))}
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
  settingsLink: { alignSelf: 'flex-end', paddingVertical: 8, marginBottom: 8 },
  link: { color: colors.primary, fontWeight: '700', fontSize: fontSizes.small },
  empty: { fontSize: fontSizes.body, color: colors.textMuted, textAlign: 'center', marginTop: 40 },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  unread: { backgroundColor: colors.card, borderRadius: 10 },
  icon: { fontSize: 22 },
  itemText: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  title: { flexShrink: 1, fontSize: fontSizes.body, fontWeight: 'bold', color: colors.text },
  newTag: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.onPrimary,
    backgroundColor: colors.primary,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    overflow: 'hidden',
  },
  message: { fontSize: fontSizes.body, color: colors.text },
  muted: { fontSize: fontSizes.small, color: colors.textMuted, marginTop: 2 },
});
