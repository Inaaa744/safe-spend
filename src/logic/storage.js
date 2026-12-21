// storage.js — saves and loads Safe Spend data in Firebase Firestore
// The function names are the same as before, so the screens don't need to change.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, ensureUser } from './firebase';
import { categoryKey } from '../constants/categories';

const DEFAULT_SETTINGS = {
  monthlyBills: 0,       // must-pay bills per month (RM)
  textSize: 'standard',  // 'standard' | 'large' | 'extraLarge'
  language: 'en',        // 'en' | 'bm'
  hideAmounts: false,    // show "RM ••••" on Home until tapped
  dailyReminder: false,  // phone notification every day at reminderHour
  reminderHour: 21,      // 20 | 21 | 22 (8, 9 or 10 pm)
  lowAlert: false,       // phone notification when Safe to Spend drops below LOW_LIMIT
  lastLowAlertDay: '',   // 'YYYY-MM-DD' of the last low alert, so it fires once a day
  lastMissedDay: '',     // 'YYYY-MM-DD' of the last "nothing recorded today" item
};

// Where this user's data lives: users/{uid}, users/{uid}/transactions
// and users/{uid}/notifications
async function getRefs() {
  const user = await ensureUser();
  const userDoc = doc(db, 'users', user.uid);
  const transactionsCol = collection(userDoc, 'transactions');
  const notificationsCol = collection(userDoc, 'notifications');
  return { userDoc, transactionsCol, notificationsCol };
}

// ---------- Transactions ----------

// Get all saved transactions (newest first).
// Older entries were saved with the category's EN or BM label: they are
// given the category's key here, the same as new entries.
// Throws if they cannot be loaded (e.g. no internet), so screens can say so
// instead of showing an empty list.
export async function getTransactions() {
  const { transactionsCol } = await getRefs();
  const snapshot = await getDocs(query(transactionsCol, orderBy('date', 'desc')));
  return snapshot.docs.map((d) => {
    const entry = d.data();
    return { ...entry, category: categoryKey(entry.category) };
  });
}

// Save a new income or expense
// entry = { type: 'income' | 'expense', amount, category, kind?: 'work' | 'personal', note? }
// category is a key from categories.js, e.g. 'grabfood' or 'fuel'
// note: what the user typed for "Other" (saved only when it isn't empty)
export async function addTransaction(entry) {
  const { transactionsCol } = await getRefs();
  const newEntry = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    date: new Date().toISOString(),
    type: entry.type,
    amount: Number(entry.amount),
    category: entry.category,
    kind: entry.type === 'income' ? null : entry.kind,
  };
  const note = String(entry.note ?? '').trim();
  if (note !== '') newEntry.note = note;
  await setDoc(doc(transactionsCol, newEntry.id), newEntry);
  return newEntry;
}

// Change an entry (e.g. move it from Work to Personal)
export async function updateTransaction(id, changes) {
  const { transactionsCol } = await getRefs();
  await updateDoc(doc(transactionsCol, id), changes);
}

// Delete an entry
export async function deleteTransaction(id) {
  const { transactionsCol } = await getRefs();
  await deleteDoc(doc(transactionsCol, id));
}

// ---------- Settings ----------

// This user's settings. Throws if they cannot be loaded (e.g. no internet):
// use it where wrong defaults would show wrong numbers (bills, hidden amounts).
export async function loadSettings() {
  const { userDoc } = await getRefs();
  const snapshot = await getDoc(userDoc);
  const saved = snapshot.exists() ? snapshot.data().settings : null;
  return { ...DEFAULT_SETTINGS, ...(saved || {}) };
}

// The same, but falls back to the defaults if they cannot be loaded
export async function getSettings() {
  try {
    return await loadSettings();
  } catch (error) {
    console.log('getSettings error:', error);
    return DEFAULT_SETTINGS;
  }
}

// Save only the settings that changed, e.g. saveSettings({ monthlyBills: 600 })
// merge: true writes just these fields, so two saves at the same time
// (e.g. a switch and a background alert) cannot undo each other.
export async function saveSettings(changes) {
  const { userDoc } = await getRefs();
  await setDoc(userDoc, { settings: changes }, { merge: true });
}

// ---------- Notifications list ----------

// Get all of this user's notifications (newest first)
export async function getNotifications() {
  try {
    const { notificationsCol } = await getRefs();
    const snapshot = await getDocs(query(notificationsCol, orderBy('date', 'desc')));
    return snapshot.docs.map((d) => d.data());
  } catch (error) {
    console.log('getNotifications error:', error);
    return [];
  }
}

// Add an item to the list
// item = { type: 'low' | 'reminder', title, message }
export async function addNotification(item) {
  const { notificationsCol } = await getRefs();
  const newItem = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    type: item.type,
    title: item.title,
    message: item.message,
    date: new Date().toISOString(),
    read: false,
  };
  await setDoc(doc(notificationsCol, newItem.id), newItem);
  return newItem;
}

// How many items the user has not seen yet (for the red dot on the bell)
export async function getUnreadCount() {
  try {
    const { notificationsCol } = await getRefs();
    const snapshot = await getDocs(query(notificationsCol, where('read', '==', false)));
    return snapshot.size;
  } catch (error) {
    console.log('getUnreadCount error:', error);
    return 0;
  }
}

// Mark every unread item as read (when the list is opened)
export async function markAllNotificationsRead() {
  const { notificationsCol } = await getRefs();
  const snapshot = await getDocs(query(notificationsCol, where('read', '==', false)));
  if (snapshot.empty) return;
  const batch = writeBatch(db);
  snapshot.docs.forEach((d) => batch.update(d.ref, { read: true }));
  await batch.commit();
}

// ---------- For testing only ----------

export async function clearAllData() {
  const { userDoc, transactionsCol, notificationsCol } = await getRefs();
  const [snapshot, notifications] = await Promise.all([
    getDocs(transactionsCol),
    getDocs(notificationsCol),
  ]);
  const batch = writeBatch(db);
  snapshot.docs.forEach((d) => batch.delete(d.ref));
  notifications.docs.forEach((d) => batch.delete(d.ref));
  batch.set(userDoc, { settings: DEFAULT_SETTINGS }, { merge: true });
  await batch.commit();
}