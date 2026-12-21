// NotificationsScreen.js — the in-app list of low-balance alerts and reminders
import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from '../components/ScaledText';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import {
  colors,
  fontSizes,
  fontWeights,
  radius,
  spacing,
  type,
  status as statusColors,
} from '../theme';
import { getNotifications, markAllNotificationsRead } from '../logic/storage';
import { formatDayTime } from '../utils/dates';

const content = {
  EN: {
    header: 'Notifications',
    settings: 'Notification settings',
    empty: 'No notifications yet.',
    new: 'NEW',
  },
  BM: {
    header: 'Notifikasi',
    settings: 'Tetapan notifikasi',
    empty: 'Belum ada notifikasi.',
    new: 'BARU',
  },
};

// Low Safe-to-Spend alerts use the amber "running low" look; reminders are green
const looks = {
  low: { icon: 'warning-outline', color: statusColors.runningLow.text, background: statusColors.runningLow.background },
  reminder: { icon: 'notifications-outline', color: colors.primary, background: colors.primarySoft },
};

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
    <Screen>
      <ScreenHeader language={language} title={t.header} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable onPress={onSettings} style={styles.settingsLink} accessibilityRole="link">
          <Ionicons name="options-outline" size={16} color={colors.primary} />
          <Text style={type.link}>{t.settings}</Text>
        </Pressable>

        {items && items.length === 0 && (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="notifications-off-outline" size={32} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyText}>{t.empty}</Text>
          </View>
        )}

        {(items || []).map((item) => {
          const look = looks[item.type] || looks.reminder;
          return (
            <View key={item.id} style={[styles.item, !item.read && styles.unread]}>
              <View style={[styles.icon, { backgroundColor: look.background }]} accessible={false}>
                <Ionicons name={look.icon} size={20} color={look.color} />
              </View>
              <View style={styles.itemText}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{item.title}</Text>
                  {!item.read && <Text style={styles.newTag}>{t.new}</Text>}
                </View>
                <Text style={styles.message}>{item.message}</Text>
                <Text style={styles.when}>{formatDayTime(item.date, language)}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxxl },
  settingsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: spacing.xs + 2,
    minHeight: 44,
    marginBottom: spacing.sm,
  },
  empty: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xxxl },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontSize: fontSizes.md, color: colors.textMuted, textAlign: 'center' },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  unread: { backgroundColor: colors.card, borderRadius: radius.md, borderBottomColor: 'transparent', marginBottom: spacing.xs },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: { flex: 1, gap: spacing.xxs },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  title: { flexShrink: 1, fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  newTag: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.onPrimary,
    backgroundColor: colors.primary,
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  message: { fontSize: fontSizes.md, color: colors.text },
  when: { ...type.muted, marginTop: spacing.xxs },
});
