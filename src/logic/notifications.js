// notifications.js — reminders and alerts shown on the phone, and the
// items they add to the in-app Notifications list.
// Local notifications only: the phone schedules them itself, no push server.
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { getSettings, saveSettings, getTransactions, addNotification } from './storage';
import { getTodaySummary, formatRM, LOW_LIMIT } from './calculations';
import { dayKey, isToday } from '../utils/dates';

// Phone notifications only exist on Android and iOS (not on web)
const supported = Platform.OS === 'android' || Platform.OS === 'ios';

const CHANNEL_ID = 'reminders';
const DAILY_ID = 'daily-reminder';

const text = {
  EN: {
    daily: "Don't forget to record today's income and spending.",
    low: (amount) => `Running low: you have ${amount} safe to spend today.`,
    lowTitle: 'Running low today',
    missedTitle: "You haven't recorded anything today",
  },
  BM: {
    daily: 'Jangan lupa rekod pendapatan dan perbelanjaan hari ini.',
    low: (amount) => `Baki rendah: anda ada ${amount} selamat dibelanjakan hari ini.`,
    lowTitle: 'Baki rendah hari ini',
    missedTitle: 'Anda belum rekod apa-apa hari ini',
  },
};

// Settings keep 'en' / 'bm'; screens and the text above use 'EN' / 'BM'
const languageOf = (settings) => (settings.language === 'bm' ? 'BM' : 'EN');

// "RM 5.00", or "- RM 5.00" when below zero (same as Home)
const money = (value) => (value < 0 ? '- ' + formatRM(-value) : formatRM(value));

// Show notifications even while the app is open
if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Android 8+ shows notifications through a channel, and Android 13+
// only asks for permission once a channel exists
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Safe Spend',
    importance: AndroidImportance.HIGH,
  });
}

function isAllowed(permission) {
  if (permission.granted) return true;
  const ios = permission.ios?.status;
  return (
    ios === IosAuthorizationStatus.PROVISIONAL ||
    ios === IosAuthorizationStatus.EPHEMERAL
  );
}

// Has the user allowed notifications for this app? (never shows a prompt)
export async function hasPermission() {
  if (!supported) return false;
  return isAllowed(await Notifications.getPermissionsAsync());
}

// Ask for permission. The phone only shows its prompt the first time;
// after the user says no, they must allow it in the phone's settings.
// Returns true if notifications are allowed.
export async function askPermission() {
  if (!supported) return false;
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (isAllowed(current)) return true;
  if (!current.canAskAgain) return false;
  return isAllowed(await Notifications.requestPermissionsAsync());
}

// The daily "record today" reminder at hour:00 (hour is 20, 21 or 22)
export async function scheduleDailyReminder(hour, language) {
  if (!supported) return;
  await ensureChannel();
  await cancelDailyReminder();
  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_ID,
    content: { title: 'Safe Spend', body: text[language].daily },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute: 0,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelDailyReminder() {
  if (!supported) return;
  await Notifications.cancelScheduledNotificationAsync(DAILY_ID);
}

// Show a notification right now
async function showNow(body) {
  await ensureChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Safe Spend', body },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
  });
}

// After log in (or when the app opens logged in): put back this user's
// reminder from their settings, and drop anything left from someone else
export async function syncNotifications(settings) {
  if (!supported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (settings.dailyReminder && (await hasPermission())) {
    await scheduleDailyReminder(settings.reminderHour, languageOf(settings));
  }
}

// After the language changes: schedule the reminder again so its text is
// in the new language. Only touches a reminder that is on.
export async function updateReminderLanguage(language) {
  if (!supported) return;
  const settings = await getSettings();
  if (settings.dailyReminder && (await hasPermission())) {
    await scheduleDailyReminder(settings.reminderHour, language);
  }
}

// On log out: nothing of this user's should pop up for the next person
export async function clearPhoneNotifications() {
  if (!supported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

// After an entry is saved: if Safe to Spend has just dropped below
// LOW_LIMIT, warn the user (at most once a day) on the phone and in the
// Notifications list. The list item is added even if the phone does not
// allow notifications.
// entry is the saved entry ({ type, amount, ... }). Returns true if it warned.
export async function checkLowAlert(entry, language) {
  const [settings, list] = await Promise.all([getSettings(), getTransactions()]);
  const today = dayKey(new Date());
  if (!settings.lowAlert || settings.lastLowAlertDay === today) return false;

  const after = getTodaySummary(list, settings.monthlyBills).safeToSpend;
  // The list already has the new entry: work back to the amount before it
  const change = entry.type === 'income' ? -entry.amount : entry.amount;
  const before = Math.round((after + change) * 100) / 100;
  if (!(after < LOW_LIMIT && before >= LOW_LIMIT)) return false;

  await saveSettings({ lastLowAlertDay: today });
  const message = text[language].low(money(after));
  await addNotification({ type: 'low', title: text[language].lowTitle, message });
  if (supported && (await hasPermission())) await showNow(message);
  return true;
}

let missedCheck = null; // the check running now, so two at once cannot add two items

// When the app is opened: if the daily reminder is on, its time has passed
// and nothing is recorded today, add "You haven't recorded anything today"
// to the Notifications list (once a day). Returns true if it added the item.
export function checkMissedReminder() {
  if (!missedCheck) {
    missedCheck = addMissedItem().finally(() => {
      missedCheck = null;
    });
  }
  return missedCheck;
}

async function addMissedItem() {
  const settings = await getSettings();
  const now = new Date();
  const today = dayKey(now);
  if (!settings.dailyReminder) return false;
  if (now.getHours() < settings.reminderHour) return false;
  if (settings.lastMissedDay === today) return false;

  const list = await getTransactions();
  if (list.some((entry) => isToday(entry.date))) return false;

  await saveSettings({ lastMissedDay: today });
  const t = text[languageOf(settings)];
  await addNotification({ type: 'reminder', title: t.missedTitle, message: t.daily });
  return true;
}
